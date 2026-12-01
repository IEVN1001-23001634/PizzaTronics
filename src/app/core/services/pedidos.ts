import { Injectable, signal } from '@angular/core';
import { EstadoPedido, NuevoPedido, Pedido } from '../../models/pedido';
import { API_URL } from '../api';

export interface PedidoRemoto {
  nombre: string;
  telefono: string;
  canal: 'sucursal' | 'domicilio';
  metodo_pago: 'tarjeta';
  direccion: {
    calle: string;
    numero: string;
    colonia: string;
    ciudad: string;
    codigoPostal: string;
    referencias: string;
  };
  items: { id_producto: number; cantidad: number }[];
}

export interface ConfirmacionPedido {
  id_pedido: number;
  folio: string;
  total: number;
  estado: EstadoPedido;
  metodo_pago_simulado: string;
  seguimiento_token?: string;
}

@Injectable({ providedIn: 'root' })
export class Pedidos {
  private readonly api = API_URL;
  private readonly estado = signal<Pedido[]>([]);
  readonly pedidos = this.estado.asReadonly();
  readonly cargando = signal(false);
  readonly error = signal('');

  constructor() {
    void this.cargarDatos();
  }

  private async solicitud<T>(ruta: string, opciones?: RequestInit): Promise<T> {
    let respuesta: Response;
    try {
      respuesta = await fetch(`${this.api}${ruta}`, {
        ...opciones,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...opciones?.headers }
      });
    } catch {
      throw new Error('No se pudo conectar con Flask.');
    }
    const datos = await respuesta.json();
    if (!respuesta.ok) {
      throw new Error(datos.error || 'Error al consultar el servidor.');
    }
    return datos as T;
  }

  async cargarDatos(): Promise<void> {
    this.cargando.set(true);
    try {
      this.estado.set(await this.solicitud<Pedido[]>('/pedidos'));
      this.error.set('');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Error desconocido.');
    } finally {
      this.cargando.set(false);
    }
  }

  async crearRemoto(datos: PedidoRemoto): Promise<ConfirmacionPedido> {
    const pedido = await this.solicitud<ConfirmacionPedido>('/pedidos', {
      method: 'POST',
      body: JSON.stringify(datos)
    });
    await this.cargarDatos();
    return pedido;
  }

  async crear(datos: NuevoPedido, telefono: string): Promise<ConfirmacionPedido> {
    return this.crearRemoto({
      nombre: datos.cliente_nombre,
      telefono,
      canal: datos.canal,
      metodo_pago: 'tarjeta',
      direccion: {
        calle: datos.direccion_entrega ?? '',
        numero: datos.canal === 'domicilio' ? 'S/N' : '',
        colonia: datos.canal === 'domicilio' ? 'Registrada' : '',
        ciudad: datos.canal === 'domicilio' ? 'Local' : '',
        codigoPostal: datos.canal === 'domicilio' ? '00000' : '',
        referencias: ''
      },
      items: datos.detalles.map(item => ({
        id_producto: item.id_producto,
        cantidad: item.cantidad
      }))
    });
  }

  obtenerPorId(id: number): Pedido | undefined {
    return this.estado().find(item => item.id_pedido === id);
  }

  siguienteEstado(pedido: Pedido): EstadoPedido | null {
    if (pedido.solicitud_estado === 'pendiente') return null;
    switch (pedido.estado) {
      case 'pendiente': return 'aceptado';
      case 'aceptado': return 'en_preparacion';
      case 'en_preparacion': return 'listo';
      case 'listo': return pedido.canal === 'domicilio' ? 'en_reparto' : 'entregado';
      case 'en_reparto': return 'entregado';
      default: return null;
    }
  }

  async solicitarCancelacion(id: number, motivo: string): Promise<boolean> {
    try {
      await this.solicitud(`/pedidos/${id}/solicitud-cancelacion`, { method: 'POST', body: JSON.stringify({ motivo }) });
      await this.cargarDatos();
      return true;
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'No se pudo enviar la solicitud.');
      return false;
    }
  }

  async cambiarEstado(id: number, estado: EstadoPedido, motivo?: string): Promise<boolean> {
    try {
      await this.solicitud(`/pedidos/${id}/estado`, {
        method: 'PATCH',
        body: JSON.stringify({ estado, motivo })
      });
      await this.cargarDatos();
      return true;
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'No se pudo actualizar.');
      return false;
    }
  }

  nombreEstado(estado: EstadoPedido): string {
    const nombres: Record<EstadoPedido, string> = {
      pendiente: 'Pendiente',
      aceptado: 'Aceptado',
      en_preparacion: 'En preparación',
      listo: 'Listo',
      en_reparto: 'En reparto',
      entregado: 'Entregado',
      cancelado: 'Cancelado'
    };
    return nombres[estado] ?? 'Desconocido';
  }
}
