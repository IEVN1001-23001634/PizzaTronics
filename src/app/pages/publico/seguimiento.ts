import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { API_URL } from '../../core/api';

type Estado = 'pendiente' | 'aceptado' | 'en_preparacion' | 'listo' | 'en_reparto' | 'entregado' | 'cancelado';
type Evento = { estado: Estado; fecha: string };
type Seguimiento = { folio: string; estado: Estado; canal: 'sucursal' | 'domicilio'; fecha: string; total: number; historial: Evento[]; mensaje?: string };

@Component({
  selector: 'app-seguimiento',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="pagina">
      <div class="panel">
        <a class="inicio" routerLink="/">← PizzaTronics</a>
        <p class="eyebrow">PIZZATRONICS / PEDIDOS</p>
        <h1>Sigue tu pedido</h1>
        <p class="intro">Consulta en qué etapa se encuentra tu pedido.</p>
        @if (cargando() && !datos()) { <p class="mensaje">Consultando pedido...</p> }
        @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
        @if (datos(); as pedido) {
          <div class="resumen">
            <div><span>Folio</span><strong>{{ pedido.folio }}</strong></div>
            <div><span>Total</span><strong>{{ moneda(pedido.total) }}</strong></div>
            <div><span>Entrega</span><strong>{{ pedido.canal === 'domicilio' ? 'A domicilio' : 'En sucursal' }}</strong></div>
          </div>
          @if (pedido.estado === 'cancelado') {
            <div class="cancelado">{{ pedido.mensaje || 'Este pedido fue cancelado.' }}</div>
          } @else {
            @if (pedido.mensaje) { <p class="mensaje">{{ pedido.mensaje }}</p> }
            <ol class="pasos">
              @for (paso of pasos(pedido); track paso.id; let i = $index) {
                <li [class.actual]="paso.id === pedido.estado" [class.completado]="completado(pedido, paso.id)">
                  <span class="circulo">{{ completado(pedido, paso.id) ? '✓' : i + 1 }}</span>
                  <div><strong>{{ paso.titulo }}</strong><small>{{ fechaEstado(pedido, paso.id) }}</small></div>
                </li>
              }
            </ol>
          }
        }
      </div>
    </section>
  `,
  styles: [`
    :host{display:block;min-height:100dvh;background:#fff8e7;color:#352334;font-family:Arial,sans-serif}
    *{box-sizing:border-box}.pagina{padding:36px 18px;display:flex;justify-content:center}
    .panel{width:100%;max-width:770px;background:#fff;border:1px solid #eedecb;border-radius:22px;padding:32px;box-shadow:0 16px 50px #4b145b0c}
    .inicio{color:#4b145b;font-weight:700;text-decoration:none}.eyebrow{color:#e84f18;font-size:12px;font-weight:800;letter-spacing:2px;margin:28px 0 7px}
    h1{font-size:clamp(28px,4vw,38px);margin:0 0 10px;color:#4b145b}.intro,.nota{color:#826f76;line-height:1.55}
    .resumen{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:26px 0}
    .resumen>div{background:#fff8ef;border:1px solid #efe3d4;padding:15px;border-radius:12px;overflow-wrap:anywhere}
    .resumen span{display:block;font-size:12px;color:#816e79;margin-bottom:7px}.resumen strong{font-size:16px;color:#381b42}
    .pasos{list-style:none;padding:0;margin:28px 0}.pasos li{display:flex;gap:17px;min-height:76px;position:relative;color:#8c8190}
    .pasos li:not(:last-child)::after{content:'';position:absolute;left:18px;top:39px;height:calc(100% - 37px);width:2px;background:#e5dbe8}
    .pasos li.completado:not(:last-child)::after{background:#7abf94}
    .circulo{display:grid;place-items:center;width:38px;height:38px;flex:none;border-radius:50%;background:#f3eaf6;font-weight:800;color:#4b145b}
    li.completado .circulo{background:#e2f4e8;color:#207341}li.actual .circulo{background:#4b145b;color:white}
    li strong{display:block;padding-top:3px;font-size:16px}li small{display:block;margin-top:5px;color:#806d80}
    li.actual strong{color:#4b145b}.cancelado,.error{padding:16px;border-radius:12px;color:#aa2e32;background:#ffeded}
    .mensaje{color:#74677c}
    .pasos li.actual { color:#4b145b }
    .panel { border:2px solid #f1dfbd; background:#fffdf8 }
    .pagina { background:linear-gradient(165deg,#fff7e4,#fff1db); min-height:100dvh }
    .resumen>div { background:#fff4dd; border:1px solid #efd8af }
    @media(max-width:550px){.panel{padding:22px}.resumen{grid-template-columns:1fr}}
  `]
})
export class SeguimientoPage implements OnInit, OnDestroy {
  private readonly api = `${API_URL}/pedidos/seguimiento`;
  private temporizador?: ReturnType<typeof setInterval>;
  readonly datos = signal<Seguimiento | null>(null);
  readonly error = signal('');
  readonly cargando = signal(false);
  private readonly token: string;

  constructor(route: ActivatedRoute) {
    this.token = route.snapshot.paramMap.get('token') ?? '';
  }

  ngOnInit(): void {
    void this.cargar();
    this.temporizador = setInterval(() => void this.cargar(), 5000);
  }

  ngOnDestroy(): void {
    if (this.temporizador) clearInterval(this.temporizador);
  }

  async cargar(): Promise<void> {
    if (this.cargando()) return;
    if (!/^[0-9a-f]{64}$/.test(this.token)) {
      this.error.set('El enlace de seguimiento no es válido.');
      return;
    }
    this.cargando.set(true);
    this.error.set('');
    try {
      const respuesta = await fetch(`${this.api}/${this.token}`, { cache: 'no-store' });
      const resultado = await respuesta.json();
      if (!respuesta.ok) throw new Error(resultado.error || 'No fue posible consultar el pedido.');
      this.datos.set(resultado as Seguimiento);
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'Error de conexión.');
    } finally {
      this.cargando.set(false);
    }
  }

  pasos(pedido: Seguimiento): { id: Estado; titulo: string }[] {
    const pasos: { id: Estado; titulo: string }[] = [
      { id: 'pendiente', titulo: 'Pedido recibido' },
      { id: 'aceptado', titulo: 'Pedido confirmado' },
      { id: 'en_preparacion', titulo: 'En preparación' },
      { id: 'listo', titulo: 'Listo' }
    ];
    if (pedido.canal === 'domicilio') pasos.push({ id: 'en_reparto', titulo: 'En camino' });
    pasos.push({ id: 'entregado', titulo: 'Entregado' });
    return pasos;
  }

  completado(pedido: Seguimiento, estado: Estado): boolean {
    const lista = this.pasos(pedido).map(p => p.id);
    return lista.indexOf(estado) <= lista.indexOf(pedido.estado);
  }

  fechaEstado(pedido: Seguimiento, estado: Estado): string {
    const evento = [...pedido.historial].reverse().find(x => x.estado === estado);
    if (!evento) return 'Pendiente';
    return new Date(evento.fecha).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' });
  }

  moneda(valor: number): string {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(valor);
  }
}
