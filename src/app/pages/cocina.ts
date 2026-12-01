import { Component, OnDestroy, computed, effect, inject, signal, untracked } from '@angular/core';
import { Pedidos } from '../core/services/pedidos';
import { Pedido } from '../models/pedido';
import { API_URL } from '../core/api';

type IngredientePreparacion = { id_ingrediente: number; ingrediente: string; cantidad: number; unidad: string };
type EstadoReceta = { estado: 'cargando' | 'lista' | 'error'; ingredientes: IngredientePreparacion[] };

@Component({
  selector: 'app-cocina',
  standalone: true,
  template: `
    <section class="wrap">
      <header>
        <div>
          <small>PIZZATRONICS / COCINA</small>
          <h1>Órdenes en cocina 🍕</h1>
          
        </div>
        <button type="button" (click)="servicio.cargarDatos()">Actualizar</button>
      </header>
      @if (avisoSolicitud()) { <p class="error">{{ avisoSolicitud() }}</p> }
      @if (servicio.error()) {
        <div class="error">{{ servicio.error() }}</div>
      }
      <div class="grid">
        @for (pedido of activos(); track pedido.id_pedido) {
          <article>
            <div class="heading">
              <strong>{{ pedido.folio }}</strong>
              <span>{{ servicio.nombreEstado(pedido.estado) }}</span>
            </div>
            <h2>{{ pedido.cliente_nombre }}</h2>
            <p>{{ pedido.canal === 'domicilio' ? '🛵 Domicilio' : '🏪 Sucursal' }}</p>
            <div class="preparaciones">
              @for (detalle of pedido.detalles; track detalle.id_producto) {
                <section class="preparacion">
                  <div class="producto-titulo">
                    <strong>{{ detalle.cantidad }}× {{ detalle.nombre }}</strong>
                  </div>
                  @if (recetas()[detalle.id_producto]; as receta) {
                    @if (receta.estado === 'cargando') {
                      <p class="receta-aviso">Consultando ingredientes...</p>
                    } @else if (receta.estado === 'error') {
                      <div class="receta-aviso">
                        <span>No se pudo consultar la receta.</span>
                        <button type="button" class="receta-reintentar" (click)="cargarReceta(detalle.id_producto, true)">Reintentar</button>
                      </div>
                    } @else if (receta.ingredientes.length) {
                      <div class="receta-label">Ingredientes para {{ detalle.cantidad }} {{ detalle.cantidad === 1 ? 'unidad' : 'unidades' }}</div>
                      <ul class="receta-ingredientes">
                        @for (ingrediente of receta.ingredientes; track ingrediente.id_ingrediente) {
                          <li><span>{{ ingrediente.ingrediente }}</span><strong>{{ cantidadIngrediente(ingrediente.cantidad, detalle.cantidad) }} {{ ingrediente.unidad }}</strong></li>
                        }
                      </ul>
                    } @else {
                      <p class="receta-aviso">Este producto no tiene una receta de ingredientes registrada.</p>
                    }
                  }
                </section>
              }
            </div>
            @if (pedido.solicitud_estado === 'pendiente') {
              <p>Solicitud enviada. Esperando decisión de gerencia.</p>
            } @else {
              @if (pedido.solicitud_estado === 'rechazada') {
                <p>Gerencia rechazó la cancelación. Continúa con el pedido.</p>
              }
              @if (pedido.solicitud_destino === 'cocina' && pedido.solicitud_respuesta) {
                <p>Gerencia: {{ pedido.solicitud_respuesta }}</p>
              }
              @if (puedeAvanzarEnCocina(pedido)) {
                <label>Motivo de solicitud <textarea #motivo rows="3" maxlength="500" style="display:block;width:100%;margin:8px 0"></textarea></label>
                <button type="button" class="cancelar-btn" [disabled]="procesando() !== 0" (click)="solicitar(pedido, motivo.value)">Solicitar cancelación</button>
              }
            }
            <div class="footer">
              <strong>{{ moneda(pedido.total) }}</strong>
              <div class="acciones-pedido">
                @if (puedeAvanzarEnCocina(pedido)) {
                  <button type="button" [disabled]="procesando() !== 0" (click)="avanzar(pedido)">
                    {{ textoAccion(pedido) }}
                  </button>
                } @else if (pedido.estado === 'listo') {
                  <span class="listo-caja">Listo para que caja lo entregue</span>
                }
              </div>
            </div>
          </article>
        } @empty {
          <div class="empty">No hay pedidos pendientes en cocina.</div>
        }
      </div>
    </section>
  `,
  styles: [`
    :host { display: block; }
    .wrap { padding: 28px; color: #4B145B; }
    header { display: flex; justify-content: space-between; align-items: center; gap: 18px; margin-bottom: 24px; }
    h1 { font-size: 34px; margin: 5px 0; }
    header p { color: #806B58; margin: 0; }
    small { color: #D62828; font-weight: bold; letter-spacing: 2px; }
    button { border: 0; border-radius: 28px; background: #D62828; color: white; padding: 11px 18px; cursor: pointer; font-weight: bold; }
    button:disabled { opacity: .5; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 18px; }
    article { border: 2px solid #EEDFC5; border-radius: 18px; padding: 20px; background: #FFFDF8; }
    .heading, .footer { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .heading span { background: #FFF0C8; padding: 5px 10px; border-radius: 20px; font-size: 12px; }
    h2 { margin: 20px 0 5px; }
    article p { color: #806B58; }
    .preparaciones { display: grid; gap: 12px; margin: 20px 0 28px; min-height: 90px; }
    .preparacion { background: #FFFFFF; border: 1px solid #EEDFC5; border-radius: 14px; padding: 15px; }
    .producto-titulo { font-size: 17px; }
    .receta-label { margin-top: 10px; color: #806B58; font-size: 13px; font-weight: 700; }
    .receta-ingredientes { list-style: none; margin: 9px 0 0; padding: 0; }
    .receta-ingredientes li { display: flex; justify-content: space-between; align-items: baseline; gap: 14px; border-bottom: 1px solid #F3EBDA; padding: 7px 0; }
    .receta-ingredientes li:last-child { border-bottom: 0; }
    .receta-ingredientes li strong { white-space: nowrap; }
    .receta-aviso { color: #806B58; font-size: 13px; margin: 10px 0 0; }
    .receta-reintentar { margin-left: 10px; padding: 6px 10px; font-size: 12px; background: #4B145B; }
    .footer { border-top: 1px solid #EEDFC5; padding-top: 15px; }
    .acciones-pedido { display: flex; justify-content: flex-end; align-items: center; flex-wrap: wrap; gap: 10px; }
    .cancelar-btn { background: #FFF0EF; color: #A12020; border: 1px solid #E9B2AE; }
    .listo-caja { display:inline-flex; align-items:center; padding:10px 14px; border-radius:999px; background:#FFF3CF; color:#7A5A0F; font-size:13px; font-weight:800; }
    .modal-fondo { position: fixed; inset: 0; background: rgba(20, 10, 25, .65); display: grid; place-items: center; z-index: 2000; padding: 20px; }
    .modal { width: 100%; max-width: 480px; padding: 28px; background: white; color: #352334; border-radius: 18px; box-shadow: 0 20px 60px #0003; }
    .modal h2 { margin: 0 0 14px; }
    .modal p { line-height: 1.5; }
    .modal-acciones { display: flex; flex-wrap: wrap; gap: 10px; justify-content: flex-end; margin-top: 24px; }
    .volver-btn { background: #F3ECF4; color: #4B145B; }
    .error { color: #B22222; margin-bottom: 15px; }
    .empty { padding: 50px; background: #FFFDF8; border-radius: 15px; text-align: center; }
    @media(max-width: 650px) { .wrap { padding: 15px; } header { flex-direction: column; align-items: flex-start; } }
  `]
})
export class CocinaPage implements OnDestroy {
  readonly servicio = inject(Pedidos);
  readonly procesando = signal(0);
  readonly recetas = signal<Record<number, EstadoReceta>>({});
  private readonly temporizador = setInterval(() => void this.servicio.cargarDatos(), 5000);
  readonly activos = computed(() => this.servicio.pedidos().filter(p =>
    ['aceptado', 'en_preparacion', 'listo'].includes(p.estado) || (p.estado === 'cancelado' && p.solicitud_estado === 'aprobada' && p.solicitud_destino === 'cocina' && Date.now() - new Date(p.fecha).getTime() < 86400000)
  ));

  constructor() {
    effect(() => {
      const ids = [...new Set(this.activos().flatMap(pedido => pedido.detalles.map(detalle => detalle.id_producto)))];
      untracked(() => {
        for (const id of ids) {
          if (!this.recetas()[id]) void this.cargarReceta(id);
        }
      });
    });
  }

  async cargarReceta(idProducto: number, forzar = false): Promise<void> {
    if (!forzar && this.recetas()[idProducto]) return;
    this.recetas.update(actual => ({ ...actual, [idProducto]: { estado: 'cargando', ingredientes: [] } }));
    try {
      const respuesta = await fetch(`${API_URL}/recetas/${idProducto}`, { credentials: 'include' });
      if (!respuesta.ok) throw new Error('Error al consultar la receta');
      const datos: unknown = await respuesta.json();
      if (!Array.isArray(datos)) throw new Error('Respuesta de receta inválida');
      const ingredientes = datos.filter(item =>
        item && typeof item === 'object' &&
        typeof item.ingrediente === 'string' &&
        typeof item.cantidad === 'number' &&
        typeof item.unidad === 'string' &&
        typeof item.id_ingrediente === 'number'
      ) as IngredientePreparacion[];
      this.recetas.update(actual => ({ ...actual, [idProducto]: { estado: 'lista', ingredientes } }));
    } catch {
      this.recetas.update(actual => ({ ...actual, [idProducto]: { estado: 'error', ingredientes: [] } }));
    }
  }

  cantidadIngrediente(cantidad: number, unidades: number): string {
    return Number((cantidad * unidades).toFixed(3)).toLocaleString('es-MX', { maximumFractionDigits: 3 });
  }

  ngOnDestroy(): void { clearInterval(this.temporizador); }

  puedeAvanzarEnCocina(pedido: Pedido): boolean {
    return pedido.solicitud_estado !== 'pendiente' && (pedido.estado === 'aceptado' || pedido.estado === 'en_preparacion');
  }

  async solicitar(pedido: Pedido, motivo: string): Promise<void> {
    if (!this.puedeAvanzarEnCocina(pedido) || this.procesando()) return;
    if (motivo.trim().length < 5) { this.avisoSolicitud.set('Escribe un motivo de al menos 5 caracteres.'); return; }
    this.avisoSolicitud.set('');
    this.procesando.set(pedido.id_pedido);
    try { await this.servicio.solicitarCancelacion(pedido.id_pedido, motivo.trim()); }
    finally { this.procesando.set(0); }
  }
  readonly avisoSolicitud = signal('');

  textoAccion(pedido: Pedido): string {
    const nombres: Record<string, string> = {
      aceptado: 'Iniciar preparación',
      en_preparacion: 'Marcar listo'
    };
    return nombres[pedido.estado] ?? 'Avanzar';
  }

  async avanzar(pedido: Pedido): Promise<void> {
    if (!this.puedeAvanzarEnCocina(pedido) || this.procesando()) return;
    const siguiente = pedido.estado === 'aceptado' ? 'en_preparacion' : 'listo';
    this.procesando.set(pedido.id_pedido);
    await this.servicio.cambiarEstado(pedido.id_pedido, siguiente);
    this.procesando.set(0);
  }

  moneda(valor: number): string {
    return valor.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
  }
}
