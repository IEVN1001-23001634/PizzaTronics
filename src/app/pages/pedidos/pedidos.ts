
import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Pedidos } from '../../core/services/pedidos';
import { Productos } from '../../core/services/productos';
import { Clientes } from '../../core/services/clientes';
import {
  CanalPedido,
  ItemCarrito,
  NuevoPedido,
  Pedido
} from '../../models/pedido';
import { Chefsito } from '../../shared/chefsito/chefsito';

const MAX_PRODUCTOS_DISTINTOS = 10;
const MAX_UNIDADES_POR_PRODUCTO = 5;
const MAX_TOTAL_ARTICULOS = 20;

@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [FormsModule, Chefsito],
  templateUrl: './pedidos.html',
  styleUrl: './pedidos.scss'
})
export class PedidosPage implements OnDestroy {
  private readonly temporizador = setInterval(() => void this.servicio.cargarDatos(), 5000);
  readonly procesando = signal(false);

  ngOnDestroy(): void { clearInterval(this.temporizador); }
  readonly servicio = inject(Pedidos);
  readonly productosService = inject(Productos);
  readonly clientesService = inject(Clientes);

  readonly IVA = 0.16;

  readonly dinero = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN'
  });

  busqueda = signal('');
  filtroEstado = signal('todos');
  busquedaProducto = signal('');

  formularioVisible = signal(false);
  detalleVisible = signal<Pedido | null>(null);

  clienteId = signal(0);
  canal = signal<CanalPedido>('sucursal');
  carrito = signal<ItemCarrito[]>([]);

  mensaje = signal('');
  error = signal('');

  clientesActivos = computed(() =>
    this.clientesService.clientes().filter(
      cliente => cliente.estado === 'activo'
    )
  );

  catalogo = computed(() => {
    const texto = this.busquedaProducto().trim().toLowerCase();

    return this.productosService.productos().filter(producto =>
      producto.disponibilidad &&
      (
        producto.nombre.toLowerCase().includes(texto) ||
        producto.descripcion.toLowerCase().includes(texto)
      )
    );
  });

  pedidosFiltrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    const estado = this.filtroEstado();

    return this.servicio.pedidos().filter(pedido => {
      const coincideTexto =
        pedido.folio.toLowerCase().includes(texto) ||
        pedido.cliente_nombre.toLowerCase().includes(texto);

      return coincideTexto &&
        (estado === 'todos' || pedido.estado === estado);
    });
  });

  totalPedidos = computed(() =>
    this.servicio.pedidos().length
  );

  pendientes = computed(() =>
    this.servicio.pedidos().filter(pedido =>
      !['entregado', 'cancelado'].includes(pedido.estado)
    ).length
  );

  entregados = computed(() =>
    this.servicio.pedidos().filter(
      pedido => pedido.estado === 'entregado'
    ).length
  );

  total = computed(() =>
    Math.round(
      this.carrito().reduce(
        (acumulado, item) =>
          acumulado + item.precio * item.cantidad,
        0
      ) * 100
    ) / 100
  );

  subtotal = computed(() =>
    Math.round(
      (this.total() / (1 + this.IVA)) * 100
    ) / 100
  );

  iva = computed(() =>
    Math.round(
      (this.total() - this.subtotal()) * 100
    ) / 100
  );

  nombreCliente(id: number): string {
    const cliente = this.clientesService.obtenerPorId(id);

    return cliente
      ? [
          cliente.nombre,
          cliente.apellido_paterno,
          cliente.apellido_materno
        ].filter(Boolean).join(' ')
      : 'Cliente no encontrado';
  }

  direccionCliente(): string {
    const cliente = this.clientesService.obtenerPorId(
      this.clienteId()
    );

    if (!cliente) {
      return '';
    }

    const direccion = cliente.direccion;

    return [
      direccion.calle,
      direccion.numero,
      direccion.colonia,
      direccion.ciudad,
      direccion.codigo_postal
    ].filter(valor => valor.trim()).join(', ');
  }

  formatoMoneda(valor: number): string {
    return this.dinero.format(valor);
  }

  fechaTexto(fecha: string): string {
    return new Date(fecha).toLocaleString('es-MX', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  }

  nuevo(): void {
    this.clienteId.set(0);
    this.canal.set('sucursal');
    this.carrito.set([]);
    this.busquedaProducto.set('');
    this.error.set('');
    this.formularioVisible.set(true);
  }

  cerrar(): void {
    this.formularioVisible.set(false);
    this.error.set('');
  }

  agregarProducto(id: number): void {
    const producto = this.productosService.productos().find(
      producto =>
        producto.id_producto === id &&
        producto.disponibilidad
    );

    if (!producto) {
      return;
    }

    const totalActual = this.carrito().reduce((suma, item) => suma + item.cantidad, 0);
    const existente = this.carrito().find(item => item.id_producto === id);

    if (!existente && this.carrito().length >= MAX_PRODUCTOS_DISTINTOS) {
      this.error.set(`Máximo ${MAX_PRODUCTOS_DISTINTOS} productos distintos por pedido.`);
      return;
    }

    if (totalActual >= MAX_TOTAL_ARTICULOS) {
      this.error.set(`Máximo ${MAX_TOTAL_ARTICULOS} artículos en total por pedido.`);
      return;
    }

    if (existente && existente.cantidad >= MAX_UNIDADES_POR_PRODUCTO) {
      this.error.set(`Cada producto permite como máximo ${MAX_UNIDADES_POR_PRODUCTO} unidades.`);
      return;
    }

    this.error.set('');
    this.carrito.update(items => {
      const yaExiste = items.find(item => item.id_producto === id);

      if (yaExiste) {
        return items.map(item =>
          item.id_producto === id
            ? {
                ...item,
                cantidad: Math.min(MAX_UNIDADES_POR_PRODUCTO, item.cantidad + 1)
              }
            : item
        );
      }

      return [
        ...items,
        {
          id_producto: id,
          nombre: producto.nombre,
          precio: producto.precio,
          cantidad: 1
        }
      ];
    });
  }

  cambiarCantidad(id: number, cambio: number): void {
    const totalActual = this.carrito().reduce((suma, item) => suma + item.cantidad, 0);
    if (cambio > 0 && totalActual >= MAX_TOTAL_ARTICULOS) {
      this.error.set(`Máximo ${MAX_TOTAL_ARTICULOS} artículos en total por pedido.`);
      return;
    }
    this.error.set('');
    this.carrito.update(items =>
      items
        .map(item =>
          item.id_producto === id
            ? {
                ...item,
                cantidad: Math.max(0, Math.min(MAX_UNIDADES_POR_PRODUCTO, item.cantidad + cambio))
              }
            : item
        )
        .filter(item => item.cantidad > 0)
    );
  }

  quitarProducto(id: number): void {
    this.carrito.update(items =>
      items.filter(item => item.id_producto !== id)
    );
  }

  async confirmar(): Promise<void> {
    if (this.procesando()) return;
    this.error.set('');

    const cliente = this.clientesActivos().find(
      cliente => cliente.id_usuario === this.clienteId()
    );

    if (!cliente) {
      this.error.set('Selecciona un cliente activo.');
      return;
    }

    if (!this.carrito().length) {
      this.error.set('Agrega al menos un producto al pedido.');
      return;
    }

    const direccion = this.direccionCliente();

    if (this.canal() === 'domicilio' && !direccion.trim()) {
      this.error.set(
        'El cliente necesita una dirección registrada para entrega a domicilio.'
      );
      return;
    }

    const productosActuales = this.productosService.productos();

    const hayNoDisponibles = this.carrito().some(item =>
      !productosActuales.some(producto =>
        producto.id_producto === item.id_producto &&
        producto.disponibilidad
      )
    );

    if (hayNoDisponibles) {
      this.error.set(
        'Hay productos que ya no están disponibles.'
      );
      return;
    }

    const datos: NuevoPedido = {
      id_usuario: cliente.id_usuario,
      cliente_nombre: this.nombreCliente(cliente.id_usuario),
      direccion_entrega: this.canal() === 'domicilio'
        ? direccion
        : '',
      canal: this.canal(),
      subtotal: this.subtotal(),
      iva: this.iva(),
      porcentaje_iva: this.IVA * 100,
      total: this.total(),
      detalles: this.carrito().map(item => ({
        id_producto: item.id_producto,
        nombre: item.nombre,
        cantidad: item.cantidad,
        precio_unitario: item.precio,
        subtotal: Math.round(
          item.precio * item.cantidad * 100
        ) / 100
      }))
    };

    this.procesando.set(true);
    try {
      const pedido = await this.servicio.crear(datos, cliente.telefono);

      this.cerrar();
      this.carrito.set([]);

      this.mensaje.set(
        'Pedido ' + pedido.folio + ' registrado correctamente.'
      );
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'No fue posible guardar el pedido.');
    } finally {
      this.procesando.set(false);
    }
  }

  verDetalle(pedido: Pedido): void {
    this.motivoCancelacion.set('');
    this.detalleVisible.set(pedido);
  }

  cerrarDetalle(): void {
    this.detalleVisible.set(null);
  }

  async avanzar(pedido: Pedido): Promise<void> {
    const siguiente = this.servicio.siguienteEstado(pedido);

    if (
      siguiente &&
      await this.servicio.cambiarEstado(pedido.id_pedido, siguiente)
    ) {
      this.mensaje.set('Estado del pedido actualizado.');
      this.refrescarDetalle(pedido.id_pedido);
    }
  }

  readonly motivoCancelacion = signal('');

  async cancelar(pedido: Pedido): Promise<void> {
    const motivo = this.motivoCancelacion().trim();
    if (motivo.length < 5 || motivo.length > 500) return;
    if (
      await this.servicio.solicitarCancelacion(pedido.id_pedido, motivo)
    ) {
      this.motivoCancelacion.set('');
      this.mensaje.set('Solicitud enviada a gerencia.');
      this.refrescarDetalle(pedido.id_pedido);
    }
  }

  private refrescarDetalle(id: number): void {
    if (this.detalleVisible()?.id_pedido === id) {
      this.detalleVisible.set(
        this.servicio.obtenerPorId(id) ?? null
      );
    }
  }

  puedeCancelar(pedido: Pedido): boolean {
    return pedido.solicitud_estado !== 'pendiente' && ['pendiente', 'aceptado', 'en_preparacion', 'listo'].includes(pedido.estado);
  }
}
