import { Component, OnDestroy, OnInit, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { API_URL } from '../../core/api';

type EstadoPedido = 'pendiente' | 'aceptado' | 'en_preparacion' | 'listo' | 'en_reparto' | 'entregado' | 'cancelado';
type PedidoTablero = { folio: string; estado: EstadoPedido; fecha: string; mensaje?: string; cancelacion_restante_ms?: number | null };

@Component({
  selector: 'app-tablero-sucursal',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="pantalla">
      <header class="cabecera">
        <a routerLink="/menu" class="marca">
          <img src="/Logo_PizzaTronics.png" alt="PizzaTronics" />
          <span>Pedidos para recoger</span>
        </a>
        <span class="en-vivo"><span class="punto"></span> Estado en vivo</span>
      </header>

      <section class="contenido">
        <div class="encabezado">
          <div>
            <span class="etiqueta">PIZZATRONICS / SUCURSAL</span>
            <h1>Consulta el avance de tu pedido</h1>
            <p>Busca tu folio y selecciona «Ver avance» para conocer su estado.</p>
          </div>
          <div class="resumen"><strong>{{ pedidos().length }}</strong><span>Pedidos activos</span></div>
        </div>

        <label class="buscar">
          <span aria-hidden="true">⌕</span>
          <input type="search" placeholder="Buscar por número de folio" aria-label="Buscar por número de folio" [value]="busqueda()" (input)="buscar($event)" />
        </label>

        @if (error()) {
          <div class="error" role="alert">
            <span>{{ error() }}</span>
            <button type="button" (click)="cargar()">Reintentar</button>
          </div>
        }

        @if (!error()) {
          <div class="contadores">
            <div class="contador esperando"><strong>{{ pendientes() }}</strong><span>Por confirmar</span></div>
            <div class="contador preparando"><strong>{{ preparando() }}</strong><span>En preparación</span></div>
            <div class="contador listo"><strong>{{ listos() }}</strong><span>Listos para recoger</span></div>
          </div>

          <div class="pedidos">
            @for (pedido of filtrados(); track pedido.folio) {
              <article class="pedido" [class.esta-listo]="pedido.estado === 'listo'">
                <div class="pedido-cabecera">
                  <div class="identificador">
                    <span class="etiqueta-folio">PEDIDO</span>
                    <strong>{{ corto(pedido.folio) }}</strong>
                    <small>{{ pedido.folio }}</small>
                  </div>
                  <div class="detalle-estado">
                    <span class="estado" [class.pendiente]="pedido.estado === 'pendiente'" [class.aceptado]="pedido.estado === 'aceptado'" [class.preparacion]="pedido.estado === 'en_preparacion'" [class.finalizado]="pedido.estado === 'listo'">
                      {{ etiquetaEstado(pedido.estado) }}
                    </span>
                    @if (pedido.estado !== 'cancelado') { <span class="etapas">Etapa {{ indiceEstado(pedido.estado) + 1 }} de 4</span> }
                  </div>
                </div>

                @if (pedido.mensaje) { <p>{{ pedido.mensaje }}</p> }
                @if (pedido.estado !== 'cancelado') {
                <div class="progreso" role="progressbar" [attr.aria-valuenow]="indiceEstado(pedido.estado) + 1" aria-valuemin="0" aria-valuemax="4" [attr.aria-label]="'Avance del pedido ' + corto(pedido.folio)">
                  <div class="avance" [style.width.%]="(indiceEstado(pedido.estado) + 1) * 25"></div>
                </div>

                <button class="ver-avance" type="button" (click)="alternar(pedido.folio)" [attr.aria-expanded]="expandido() === pedido.folio">
                  {{ expandido() === pedido.folio ? 'Ocultar avance' : 'Ver avance' }}
                  <span aria-hidden="true">{{ expandido() === pedido.folio ? '−' : '+' }}</span>
                </button>

                @if (expandido() === pedido.folio) {
                  <ol class="linea-tiempo">
                    @for (etapa of etapas; track etapa.id; let i = $index) {
                      <li [class.completada]="indiceEstado(pedido.estado) > i" [class.actual]="indiceEstado(pedido.estado) === i">
                        <span class="paso">{{ indiceEstado(pedido.estado) >= i ? '✓' : i + 1 }}</span>
                        <span class="texto-paso"><strong>{{ etapa.titulo }}</strong><small>{{ etapa.descripcion }}</small></span>
                        @if (indiceEstado(pedido.estado) === i) { <span class="actual-tag">Actual</span> }
                      </li>
                    }
                  </ol>
                }
                }
              </article>
            } @empty {
              <div class="vacio">
                <span>🍕</span>
                <h2>{{ busqueda().trim() ? 'No encontramos ese folio' : 'No hay pedidos activos por ahora' }}</h2>
                <p>{{ busqueda().trim() ? 'Comprueba el número o intenta nuevamente.' : 'Cuando se registren pedidos para recoger, aparecerán aquí.' }}</p>
              </div>
            }
          </div>
        }
      </section>
    </main>
  `,
  styles: [`
    :host{display:block;min-height:100dvh;background:#fff8e7;color:#4b145b;font-family:Arial,sans-serif}
    *{box-sizing:border-box}.pantalla{min-height:100dvh}.cabecera{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:15px clamp(16px,4vw,60px);background:#fff2c8;border-bottom:4px solid #f4c542}
    .marca{display:flex;align-items:center;gap:14px;color:#4b145b;text-decoration:none;font-size:clamp(18px,2.5vw,27px);font-weight:900}.marca img{width:74px;height:62px;object-fit:contain}
    .en-vivo{font-weight:700;font-size:13px;color:#217145;display:flex;align-items:center;gap:8px}.punto{width:9px;height:9px;border-radius:50%;background:#23b366}
    .contenido{max-width:1290px;margin:auto;padding:clamp(18px,4vw,50px)}.encabezado{display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap}.etiqueta{font-size:12px;letter-spacing:2px;font-weight:900;color:#e84f18}
    h1{font-size:clamp(27px,3.8vw,47px);margin:10px 0;color:#4b145b;line-height:1.15}.encabezado p{font-size:clamp(14px,1.7vw,18px);color:#765d70;margin:0;line-height:1.5}
    .resumen{display:flex;align-items:center;gap:12px;padding:13px 22px;border-radius:20px;background:#fff;border:1px solid #efd9ba}.resumen strong{font-size:32px}.resumen span{font-size:13px;font-weight:700;color:#766474}
    .buscar{display:flex;align-items:center;gap:12px;background:#fff;border:2px solid #edd8b5;border-radius:16px;padding:10px 18px;max-width:640px;margin:26px 0}.buscar span{font-size:28px}.buscar input{width:100%;border:0;outline:none;background:transparent;padding:6px 0;font:inherit;color:#4b145b;font-size:16px}
    .contadores{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:24px}.contador{display:flex;align-items:center;gap:12px;border:1px solid #ead8c0;background:#fff;border-radius:15px;padding:14px 18px}.contador strong{font-size:29px}.contador span{font-weight:700;color:#715b70;font-size:14px}.contador.esperando{border-left:5px solid #c99c3f}.contador.preparando{border-left:5px solid #e84f18}.contador.listo{border-left:5px solid #30a365}
    .pedidos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}.pedido{background:#fff;border:2px solid #ead8c0;border-radius:22px;padding:23px;min-width:0;box-shadow:0 5px 0 rgba(75,20,91,.04)}.pedido.esta-listo{border-color:#9dd5b0;background:#f7fff7}
    .pedido-cabecera{display:flex;justify-content:space-between;align-items:center;gap:12px}.identificador{display:grid;gap:3px}.etiqueta-folio{font-size:11px;letter-spacing:1.5px;color:#e84f18;font-weight:900}.identificador strong{font-size:clamp(28px,3vw,43px);line-height:1.1}.identificador small{font-size:12px;color:#826f7d;overflow-wrap:anywhere}
    .detalle-estado{display:grid;justify-items:end;gap:9px}.estado{border-radius:99px;padding:9px 14px;font-weight:800;font-size:12px;text-align:center}.estado.pendiente{background:#fff0d1;color:#8f5a03}.estado.aceptado{background:#ede4ff;color:#613291}.estado.preparacion{background:#fff0e9;color:#b63a0c}.estado.finalizado{background:#dcf6e5;color:#176b39}.etapas{font-size:12px;color:#7b6778}
    .progreso{background:#f2e7ee;height:9px;border-radius:20px;overflow:hidden;margin:24px 0 16px}.avance{height:100%;background:linear-gradient(90deg,#e84f18,#6e2073);border-radius:20px;transition:width .3s}.esta-listo .avance{background:#289d59}
    .ver-avance{width:100%;display:flex;align-items:center;justify-content:center;gap:12px;border:1px solid #4b145b;background:#fff;color:#4b145b;padding:12px;border-radius:12px;font-size:15px;font-weight:800;cursor:pointer}.ver-avance:hover{background:#fff2d5}.ver-avance span{font-size:22px;line-height:15px}
    .linea-tiempo{list-style:none;margin:22px 0 0;padding:0 0 0 6px;display:grid;gap:0}.linea-tiempo li{display:flex;align-items:flex-start;gap:13px;position:relative;padding:0 0 24px;color:#9d8a98}.linea-tiempo li:not(:last-child):before{content:'';position:absolute;top:30px;bottom:2px;left:14px;width:2px;background:#eaddec}.linea-tiempo li.completada:before{background:#4b145b}.paso{display:grid;place-items:center;flex-shrink:0;width:30px;height:30px;border-radius:50%;background:#efe4ef;color:#4b145b;font-size:13px;font-weight:900;z-index:1}.completada .paso{background:#4b145b;color:#fff}.actual .paso{background:#e84f18;color:#fff}.texto-paso{display:grid;gap:3px;padding-top:5px;flex:1}.texto-paso strong{font-size:15px}.texto-paso small{font-size:12px;line-height:1.4}.completada .texto-paso,.actual .texto-paso{color:#4b145b}.actual-tag{font-size:11px;background:#fff0d7;border-radius:99px;padding:7px 10px;color:#a34811;font-weight:800}
    .vacio{grid-column:1/-1;text-align:center;background:#fff;border:1px solid #ead8c0;border-radius:22px;padding:45px 20px}.vacio>span{font-size:42px}.vacio h2{font-size:22px;margin:12px 0}.vacio p{color:#7a6875}.error{background:#ffeded;border:1px solid #f0b7b7;color:#a12828;border-radius:14px;padding:15px;margin:20px 0;display:flex;justify-content:space-between;align-items:center;gap:16px}.error button{border:0;border-radius:9px;padding:10px 15px;background:#a12828;color:white;font-weight:800;cursor:pointer}
    @media(max-width:800px){.pedidos{grid-template-columns:1fr}.contadores{grid-template-columns:1fr}.cabecera{flex-wrap:wrap}.resumen{display:none}}
    @media(max-width:450px){.pedido{padding:16px}.pedido-cabecera{align-items:flex-start}.detalle-estado{max-width:150px}.estado{padding:8px}.marca img{width:58px;height:52px}.en-vivo{font-size:11px}}
  `]
})
export class TableroSucursal implements OnInit, OnDestroy {
  readonly pedidos = signal<PedidoTablero[]>([]);
  readonly cargando = signal(false);
  readonly error = signal('');
  readonly busqueda = signal('');
  readonly expandido = signal<string | null>(null);
  readonly etapas = [
    { id: 'pendiente', titulo: 'Pedido recibido', descripcion: 'Recibimos tu solicitud.' },
    { id: 'aceptado', titulo: 'Pedido confirmado', descripcion: 'La cocina aceptó tu pedido.' },
    { id: 'en_preparacion', titulo: 'En preparación', descripcion: 'Estamos preparando tus productos.' },
    { id: 'listo', titulo: 'Listo para recoger', descripcion: 'Puedes pasar por tu pedido.' }
  ];
  readonly filtrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    return this.pedidos().filter(p => p.folio.toLowerCase().includes(texto));
  });
  readonly pendientes = computed(() => this.pedidos().filter(p => p.estado === 'pendiente' || p.estado === 'aceptado').length);
  readonly preparando = computed(() => this.pedidos().filter(p => p.estado === 'en_preparacion').length);
  readonly listos = computed(() => this.pedidos().filter(p => p.estado === 'listo').length);
  private intervalo?: ReturnType<typeof setInterval>;
  private vencimientos = new Map<string, number>();
  private caducidad?: ReturnType<typeof setTimeout>;
  private destruido = false;

  private actualizarCaducidad(): void {
    if (this.caducidad !== undefined) clearTimeout(this.caducidad);
    const ahora = performance.now();
    this.pedidos.update(pedidos => pedidos.filter(p => p.estado !== 'cancelado' || (this.vencimientos.get(p.folio) ?? 0) > ahora));
    if (this.expandido() && !this.pedidos().some(p => p.folio === this.expandido())) this.expandido.set(null);
    const restantes = this.pedidos().filter(p => p.estado === 'cancelado').map(p => this.vencimientos.get(p.folio) ?? ahora);
    if (!this.destruido && restantes.length) {
      this.caducidad = setTimeout(() => this.actualizarCaducidad(), Math.max(0, Math.ceil(Math.min(...restantes) - ahora)));
    }
  }

  ngOnInit(): void {
    void this.cargar();
    this.intervalo = setInterval(() => void this.cargar(), 5000);
  }

  ngOnDestroy(): void {
    this.destruido = true;
    if (this.intervalo) clearInterval(this.intervalo);
    if (this.caducidad !== undefined) clearTimeout(this.caducidad);
  }

  corto(folio: string): string {
    return folio.split('-').pop() || folio;
  }

  buscar(evento: Event): void {
    this.busqueda.set((evento.target as HTMLInputElement).value);
  }

  alternar(folio: string): void {
    this.expandido.set(this.expandido() === folio ? null : folio);
  }

  indiceEstado(estado: EstadoPedido): number {
    return ['pendiente', 'aceptado', 'en_preparacion', 'listo'].indexOf(estado);
  }

  etiquetaEstado(estado: EstadoPedido): string {
    switch (estado) {
      case 'pendiente': return 'Pendiente de confirmación';
      case 'aceptado': return 'Confirmado';
      case 'en_preparacion': return 'En preparación';
      case 'listo': return 'Listo para recoger';
      case 'cancelado': return 'Cancelado';
      case 'en_reparto': return 'En reparto';
      case 'entregado': return 'Entregado';
      default: return 'Estado desconocido';
    }
  }

  async cargar(): Promise<void> {
    if (this.cargando()) return;
    this.cargando.set(true);
    const inicio = performance.now();
    try {
      const respuesta = await fetch(`${API_URL}/pedidos/tablero-sucursal`, { cache: 'no-store' });
      if (!respuesta.ok) throw new Error('No se pudo consultar el tablero.');
      const datos: { pedidos?: PedidoTablero[] } = await respuesta.json();
      if (!Array.isArray(datos.pedidos)) throw new Error('Respuesta de pedidos inválida.');
      const estados = ['pendiente', 'aceptado', 'en_preparacion', 'listo', 'cancelado'];
      if (this.destruido) return;
      const pedidos = datos.pedidos.filter(p => typeof p.folio === 'string' && estados.includes(p.estado));
      const anteriores = this.vencimientos;
      this.vencimientos = new Map<string, number>();
      for (const pedido of pedidos) {
        if (pedido.estado !== 'cancelado') continue;
        const restante = pedido.cancelacion_restante_ms;
        if (typeof restante === 'number' && Number.isFinite(restante)) {
          const limite = inicio + Math.max(0, Math.min(60000, restante));
          this.vencimientos.set(pedido.folio, Math.min(limite, anteriores.get(pedido.folio) ?? limite));
        }
      }
      this.pedidos.set(pedidos);
      this.actualizarCaducidad();
      if (this.expandido() && !this.pedidos().some(p => p.folio === this.expandido())) {
        this.expandido.set(null);
      }
      this.error.set('');
    } catch {
      this.error.set('No pudimos consultar el estado de los pedidos.');
    } finally {
      this.cargando.set(false);
    }
  }
}
