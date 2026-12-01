import { Component, OnDestroy, OnInit, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { API_URL } from '../../core/api';

type Pedido = { id_pedido: number; folio: string; cliente_nombre: string; estado: string; total: number; fecha: string };
type Ingrediente = { nombre: string; stock_actual: number; stock_minimo: number; activo: boolean };
type Bebida = { nombre?: string; producto?: string; stock_actual: number; stock_minimo: number };

@Component({
  selector: 'app-operaciones',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="operaciones">
      <header><div><span class="eyebrow">PIZZATRONICS / OPERACIONES</span><h1>Dashboard operativo</h1><p>Pedidos e inventario en una misma vista.</p></div><button type="button" (click)="cargar()" [disabled]="cargando()">{{ cargando() ? 'Actualizando...' : 'Actualizar' }}</button></header>
      @if (error()) { <div class="error" role="alert">{{ error() }}</div> }
      <div class="kpis">
        <article><small>Pedidos pendientes</small><strong>{{ pendientes() }}</strong></article>
        <article><small>En preparación</small><strong>{{ preparando() }}</strong></article>
        <article><small>Listos para entrega</small><strong>{{ listos() }}</strong></article>
        <article><small>Alertas de inventario</small><strong>{{ alertas() }}</strong></article>
      </div>
      <div class="columnas">
        <section class="panel">
          <div class="subtitulo"><h2>Pedidos activos</h2><a routerLink="/admin/pedidos">Ir a pedidos</a></div>
          @for (p of activos(); track p.id_pedido) {
            <div class="fila"><div><strong>{{ p.folio }}</strong><small>{{ p.cliente_nombre }}</small></div><span>{{ etiqueta(p.estado) }}</span></div>
          } @empty { <p>No hay pedidos activos.</p> }
        </section>
        <section class="panel">
          <div class="subtitulo"><h2>Insumos por revisar</h2><a routerLink="/admin/inventario">Ir a inventario</a></div>
          @for (i of bajos(); track i.nombre) {
            <div class="fila"><div><strong>{{ i.nombre }}</strong><small>{{ i.stock_actual }} disponibles · mínimo {{ i.stock_minimo }}</small></div><span>Stock bajo</span></div>
          } @empty { <p>Sin alertas de ingredientes.</p> }
          <h3>Bebidas por revisar</h3>
          @for (b of bajasBebidas(); track $index) {
            <div class="fila"><div><strong>{{ b.nombre || b.producto || 'Bebida' }}</strong><small>{{ b.stock_actual }} piezas · mínimo {{ b.stock_minimo }}</small></div><span>Stock bajo</span></div>
          } @empty { <p>Sin alertas de bebidas.</p> }
        </section>
      </div>
      <small class="pie">Actualización cada 20 segundos mientras esta vista esté abierta.</small>
    </section>
  `,
  styles: [`
    :host{display:block;min-width:0;color:#352334}*{box-sizing:border-box}.operaciones{max-width:1480px;margin:auto}
    header,.subtitulo{display:flex;justify-content:space-between;align-items:center;gap:15px;flex-wrap:wrap}
    .eyebrow{color:#e84f18;font-size:12px;font-weight:800;letter-spacing:1.5px}h1{font-size:clamp(28px,3vw,38px);color:#4b145b;margin:8px 0}
    p{color:#857583}header button{background:#4b145b;border:none;border-radius:11px;color:white;padding:13px 20px;cursor:pointer;font-weight:700}
    header button:disabled{opacity:.55}.kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:24px 0}
    article,.panel{background:#fff;border:1px solid #efdfd4;border-radius:16px;padding:22px}
    article small,article strong{display:block}article small{color:#857583;margin-bottom:10px}article strong{font-size:30px;color:#4b145b}
    .columnas{display:grid;grid-template-columns:1fr 1fr;gap:18px}.panel h2{margin:0;font-size:21px}
    .panel a{color:#4b145b;font-weight:700;text-decoration:none}.fila{display:flex;justify-content:space-between;gap:14px;padding:15px 0;border-bottom:1px solid #f1e6e0;align-items:center}
    .fila strong,.fila small{display:block}.fila small{color:#8c7b8b;margin-top:5px}.fila>span{border-radius:20px;padding:7px 10px;background:#fff1da;color:#8a520d;font-size:12px;white-space:nowrap}
    .panel h3{font-size:17px;margin-top:28px}.error{margin-top:18px;border-radius:10px;background:#fff0f0;color:#992929;padding:13px}.pie{display:block;color:#847885;margin:15px 0}
    @media(max-width:1050px){.kpis{grid-template-columns:repeat(2,1fr)}.columnas{grid-template-columns:1fr}}
    @media(max-width:550px){.kpis{grid-template-columns:1fr}.panel,article{padding:15px}}
  `]
})
export class OperacionesPage implements OnInit, OnDestroy {
  private readonly api = API_URL;
  private temporizador?: ReturnType<typeof setInterval>;
  readonly cargando = signal(false);
  readonly error = signal('');
  readonly pedidos = signal<Pedido[]>([]);
  readonly ingredientes = signal<Ingrediente[]>([]);
  readonly bebidas = signal<Bebida[]>([]);
  readonly pendientes = computed(() => this.pedidos().filter(p => p.estado === 'pendiente' || p.estado === 'aceptado').length);
  readonly preparando = computed(() => this.pedidos().filter(p => p.estado === 'en_preparacion').length);
  readonly listos = computed(() => this.pedidos().filter(p => p.estado === 'listo' || p.estado === 'en_reparto').length);
  readonly activos = computed(() => this.pedidos().filter(p => !['entregado', 'cancelado'].includes(p.estado)).slice(0, 15));
  readonly bajos = computed(() => this.ingredientes().filter(i => i.activo && Number(i.stock_actual) <= Number(i.stock_minimo)).slice(0, 15));
  readonly bajasBebidas = computed(() => this.bebidas().filter(b => Number(b.stock_actual) <= Number(b.stock_minimo)).slice(0, 15));
  readonly alertas = computed(() => this.bajos().length + this.bajasBebidas().length);

  ngOnInit(): void {
    void this.cargar();
    this.temporizador = setInterval(() => void this.cargar(), 20000);
  }

  ngOnDestroy(): void {
    if (this.temporizador) clearInterval(this.temporizador);
  }

  async cargar(): Promise<void> {
    if (this.cargando()) return;
    this.cargando.set(true);
    this.error.set('');
    try {
      const urls = ['/pedidos', '/inventario', '/inventario/terminados'];
      const respuestas = await Promise.all(urls.map(url => fetch(`${this.api}${url}`, { credentials: 'include', cache: 'no-store' })));
      const datos = await Promise.all(respuestas.map(async r => {
        const resultado = await r.json();
        if (!r.ok) throw new Error(resultado.error || `Error HTTP ${r.status}`);
        if (!Array.isArray(resultado)) throw new Error('Respuesta de inventario inválida.');
        return resultado;
      }));
      this.pedidos.set(datos[0] as Pedido[]);
      this.ingredientes.set(datos[1] as Ingrediente[]);
      this.bebidas.set(datos[2] as Bebida[]);
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'No fue posible actualizar los indicadores.');
    } finally {
      this.cargando.set(false);
    }
  }

  etiqueta(estado: string): string {
    const nombres: Record<string, string> = { pendiente: 'Pendiente', aceptado: 'Aceptado', en_preparacion: 'Preparación', listo: 'Listo', en_reparto: 'En reparto' };
    return nombres[estado] ?? estado;
  }
}
