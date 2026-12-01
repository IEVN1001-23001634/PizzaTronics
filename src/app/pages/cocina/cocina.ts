import { Component, OnDestroy, OnInit, computed, signal } from '@angular/core';
import { Pedido, EstadoPedido } from '../../models/pedido';
import { Chefsito } from '../../shared/chefsito/chefsito';
import { API_URL } from '../../core/api';

@Component({
  selector: 'app-cocina',
  standalone: true,
  imports: [Chefsito],
  template: `
    <section class="cocina-page">
      <header class="page-header">
        <div>
          <span class="eyebrow">PIZZATRONICS / OPERACIONES</span>
          <h1>Panel de cocina</h1>
          <p>Organiza la preparación y controla los pedidos en tiempo real.</p>
        </div>
        <app-chefsito seccion="cocina" [tamano]="125" />
      </header>

      <div class="toolbar">
        <div class="live"><span class="live-dot"></span> Actualización automática cada 10 segundos</div>
        <button type="button" (click)="cargar()" [disabled]="cargando() || procesando() !== null">
          {{ cargando() ? 'Actualizando...' : 'Actualizar ahora' }}
        </button>
      </div>

      @if (error()) {
        <div class="error-box" role="alert">
          <span>{{ error() }}</span>
          <button type="button" (click)="cargar()">Reintentar</button>
        </div>
      }

      @if (mensaje()) {
        <div class="success-box" role="status">{{ mensaje() }}</div>
      }

      <div class="board">
        <section class="column">
          <div class="column-header pending">
            <div><span class="column-icon">◷</span><h2>Pendientes</h2></div>
            <span class="count">{{ pendientes().length }}</span>
          </div>
          <div class="column-body">
            @for (pedido of pendientes(); track pedido.id_pedido) {
              <article class="order-card">
                <div class="order-top"><strong>{{ pedido.folio }}</strong><span>{{ hora(pedido.fecha) }}</span></div>
                <h3>{{ pedido.cliente_nombre }}</h3>
                <span class="delivery">{{ pedido.canal === 'domicilio' ? '🛵 Domicilio' : '🏪 Recoger en sucursal' }}</span>
                <div class="items">
                  @for (item of pedido.detalles; track $index) {
                    <div><b>{{ item.cantidad }}×</b><span>{{ item.nombre }}</span></div>
                  }
                </div>
                <button class="action-button" type="button" [disabled]="procesando() !== null" (click)="cambiarEstado(pedido, 'en_preparacion')">
                  {{ procesando() === pedido.id_pedido ? 'Guardando...' : 'Comenzar preparación' }}
                </button>
              </article>
            } @empty {
              <p class="empty">Sin pedidos pendientes por preparar.</p>
            }
          </div>
        </section>

        <section class="column">
          <div class="column-header preparing">
            <div><span class="column-icon">♨</span><h2>En preparación</h2></div>
            <span class="count">{{ preparando().length }}</span>
          </div>
          <div class="column-body">
            @for (pedido of preparando(); track pedido.id_pedido) {
              <article class="order-card">
                <div class="order-top"><strong>{{ pedido.folio }}</strong><span>{{ hora(pedido.fecha) }}</span></div>
                <h3>{{ pedido.cliente_nombre }}</h3>
                <span class="delivery">{{ pedido.canal === 'domicilio' ? '🛵 Domicilio' : '🏪 Recoger en sucursal' }}</span>
                <div class="items">
                  @for (item of pedido.detalles; track $index) {
                    <div><b>{{ item.cantidad }}×</b><span>{{ item.nombre }}</span></div>
                  }
                </div>
                <button class="action-button ready-button" type="button" [disabled]="procesando() !== null" (click)="cambiarEstado(pedido, 'listo')">
                  {{ procesando() === pedido.id_pedido ? 'Guardando...' : 'Marcar como listo' }}
                </button>
              </article>
            } @empty {
              <p class="empty">No hay pedidos en preparación.</p>
            }
          </div>
        </section>

        <section class="column">
          <div class="column-header ready">
            <div><span class="column-icon">✓</span><h2>Listos</h2></div>
            <span class="count">{{ listos().length }}</span>
          </div>
          <div class="column-body">
            @for (pedido of listos(); track pedido.id_pedido) {
              <article class="order-card">
                <div class="order-top"><strong>{{ pedido.folio }}</strong><span>{{ hora(pedido.fecha) }}</span></div>
                <h3>{{ pedido.cliente_nombre }}</h3>
                <span class="delivery">{{ pedido.canal === 'domicilio' ? '🛵 Esperando reparto' : '🏪 Esperando entrega' }}</span>
                <div class="items">
                  @for (item of pedido.detalles; track $index) {
                    <div><b>{{ item.cantidad }}×</b><span>{{ item.nombre }}</span></div>
                  }
                </div>
                <span class="ready-label">✓ Preparación terminada</span>
              </article>
            } @empty {
              <p class="empty">Todavía no hay pedidos listos.</p>
            }
          </div>
        </section>
      </div>
    </section>
  `,
  styles: [`
    :host { display:block; min-width:0; }
    .cocina-page { width:100%; max-width:1500px; margin:auto; color:#352334; }
    .eyebrow { color:#e84f18; font-size:12px; font-weight:800; letter-spacing:1.5px; }
    .page-header { display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:20px; }
    .page-header h1 { font-size:clamp(25px,3vw,36px); margin:8px 0; color:#4b145b; }
    .page-header p { margin:0; color:#777; font-size:14px; }
    .toolbar { display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:20px; flex-wrap:wrap; }
    .live { display:flex; align-items:center; gap:8px; color:#697064; font-size:13px; }
    .live-dot { width:9px; height:9px; border-radius:50%; background:#329e62; box-shadow:0 0 0 4px #e4f6e9; }
    button { font:inherit; cursor:pointer; }
    .toolbar button, .error-box button { border:1px solid #e8d9bf; background:white; color:#4b145b; border-radius:10px; padding:10px 14px; font-weight:700; }
    button:disabled { cursor:wait; opacity:.6; }
    .error-box, .success-box { border-radius:12px; padding:13px 16px; margin-bottom:15px; font-size:14px; }
    .error-box { background:#fff0ef; border:1px solid #e9aaa6; color:#a32323; display:flex; justify-content:space-between; align-items:center; gap:10px; }
    .success-box { background:#eaf8ee; border:1px solid #abdfb8; color:#267345; }
    .board { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:18px; align-items:start; }
    .column { min-width:0; background:#f7f5f2; border:1px solid #eee7dc; border-radius:16px; overflow:hidden; }
    .column-header { padding:17px; display:flex; justify-content:space-between; align-items:center; }
    .column-header > div { display:flex; align-items:center; gap:9px; }
    .column-header h2 { margin:0; font-size:18px; }
    .column-icon { font-size:24px; font-weight:800; }
    .pending { background:#fff2ce; color:#75510b; }
    .preparing { background:#fce6d9; color:#9a481c; }
    .ready { background:#dff3e4; color:#27653d; }
    .count { display:grid; place-items:center; border-radius:100px; min-width:30px; height:30px; padding:0 8px; background:rgba(255,255,255,.75); font-weight:800; }
    .column-body { display:flex; flex-direction:column; gap:12px; padding:12px; min-height:120px; }
    .order-card { background:white; border:1px solid #ebe2d7; border-radius:14px; padding:16px; box-shadow:0 4px 12px rgba(52,35,52,.04); }
    .order-top { display:flex; justify-content:space-between; gap:8px; align-items:center; font-size:13px; }
    .order-top strong { color:#4b145b; overflow-wrap:anywhere; }
    .order-top span { color:#8a8279; white-space:nowrap; }
    .order-card h3 { margin:12px 0 6px; font-size:18px; overflow-wrap:anywhere; }
    .delivery { color:#826b59; font-size:12px; font-weight:700; }
    .items { display:flex; flex-direction:column; gap:9px; padding:14px 0; margin:13px 0; border-top:1px solid #eee8e2; border-bottom:1px solid #eee8e2; }
    .items > div { display:flex; gap:10px; line-height:1.3; font-size:14px; }
    .items b { color:#e84f18; min-width:24px; }
    .action-button { display:block; width:100%; padding:11px 8px; background:#4b145b; color:white; border:0; border-radius:10px; font-weight:800; font-size:13px; }
    .action-button:hover:not(:disabled) { filter:brightness(1.14); }
    .ready-button { background:#e84f18; }
    .ready-label { display:block; text-align:center; font-weight:800; color:#287344; font-size:13px; }
    .empty { padding:18px 10px; text-align:center; font-size:13px; color:#898076; line-height:1.5; }
    @media(max-width:1100px) { .board { grid-template-columns:repeat(2,minmax(0,1fr)); } }
    @media(max-width:720px) { .board { grid-template-columns:1fr; } .page-header app-chefsito { display:none; } }
  `]
})
export class CocinaPage implements OnInit, OnDestroy {
  readonly pedidos = signal<Pedido[]>([]);
  readonly cargando = signal(false);
  readonly procesando = signal<number | null>(null);
  readonly error = signal('');
  readonly mensaje = signal('');

  readonly pendientes = computed(() => this.pedidos().filter(p => p.estado === 'aceptado'));
  readonly preparando = computed(() => this.pedidos().filter(p => p.estado === 'en_preparacion'));
  readonly listos = computed(() => this.pedidos().filter(p => p.estado === 'listo'));

  private readonly apiUrl = `${API_URL}/pedidos`;
  private intervalo: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    void this.cargar();
    this.intervalo = setInterval(() => {
      if (!this.cargando() && this.procesando() === null) {
        void this.cargar(true);
      }
    }, 10000);
  }

  ngOnDestroy(): void {
    if (this.intervalo !== null) clearInterval(this.intervalo);
  }

  hora(fecha: string): string {
    const valor = new Date(fecha);
    return Number.isNaN(valor.getTime()) ? 'Sin hora' : valor.toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' });
  }

  async cargar(silencioso = false): Promise<void> {
    if (!silencioso) this.cargando.set(true);
    try {
      const respuesta = await fetch(this.apiUrl, { cache: 'no-store', credentials: 'include' });
      if (!respuesta.ok) throw new Error('No fue posible consultar los pedidos.');
      const datos: unknown = await respuesta.json();
      if (!Array.isArray(datos)) throw new Error('La API devolvió una respuesta inesperada.');
      this.pedidos.set(datos as Pedido[]);
      this.error.set('');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Error al cargar pedidos.');
    } finally {
      this.cargando.set(false);
    }
  }

  async cambiarEstado(pedido: Pedido, nuevoEstado: EstadoPedido): Promise<void> {
    if (this.procesando() !== null) return;
    this.procesando.set(pedido.id_pedido);
    this.error.set('');
    this.mensaje.set('');
    try {
      const respuesta = await fetch(`${this.apiUrl}/${pedido.id_pedido}/estado`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado })
      });
      const resultado = await respuesta.json();
      if (!respuesta.ok) throw new Error(resultado.error || 'No se pudo actualizar el pedido.');
      this.mensaje.set(`El pedido ${pedido.folio} se actualizó correctamente.`);
      await this.cargar(true);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Error al cambiar estado.');
    } finally {
      this.procesando.set(null);
    }
  }
}
