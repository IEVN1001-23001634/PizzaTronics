import { Injectable, signal } from '@angular/core';
import { Cliente, DatosCliente } from '../../models/cliente';
import { API_URL } from '../api';

/**
 * Servicio de clientes conectado al backend Flask (tabla `clientes` de MySQL).
 * Ya no usa localStorage: los datos persisten en la base de datos.
 */
@Injectable({
  providedIn: 'root'
})
export class Clientes {
  private readonly estado = signal<Cliente[]>([]);

  readonly clientes = this.estado.asReadonly();
  readonly cargando = signal(false);
  readonly error = signal('');

  constructor() {
    void this.cargar();
  }

  private async solicitud<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
    let respuesta: Response;

    try {
      respuesta = await fetch(`${API_URL}${ruta}`, {
        ...opciones,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...opciones.headers }
      });
    } catch {
      throw new Error('No se pudo conectar con el servidor.');
    }

    const datos = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok) {
      throw new Error(datos.error ?? `Error del servidor (${respuesta.status}).`);
    }

    return datos as T;
  }

  async cargar(): Promise<void> {
    this.cargando.set(true);

    try {
      this.estado.set(await this.solicitud<Cliente[]>('/clientes'));
      this.error.set('');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'No se pudieron cargar los clientes.');
    } finally {
      this.cargando.set(false);
    }
  }

  async crear(datos: DatosCliente): Promise<Cliente> {
    const cliente = await this.solicitud<Cliente>('/clientes', {
      method: 'POST',
      body: JSON.stringify(datos)
    });

    await this.cargar();
    return cliente;
  }

  async actualizar(id: number, datos: DatosCliente): Promise<void> {
    await this.solicitud(`/clientes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datos)
    });

    await this.cargar();
  }

  async eliminar(id: number): Promise<void> {
    await this.solicitud(`/clientes/${id}`, { method: 'DELETE' });
    await this.cargar();
  }

  async cambiarEstado(id: number): Promise<void> {
    const cliente = this.obtenerPorId(id);

    if (!cliente) {
      return;
    }

    await this.solicitud(`/clientes/${id}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({
        estado: cliente.estado === 'activo' ? 'inactivo' : 'activo'
      })
    });

    await this.cargar();
  }

  obtenerPorId(id: number): Cliente | undefined {
    return this.estado().find(cliente => cliente.id_usuario === id);
  }
}
