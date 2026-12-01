import { Component, OnDestroy, OnInit, computed, signal } from '@angular/core';

import { FormsModule } from '@angular/forms';
import { API_URL } from '../../core/api';

type Metodo = { id_metodo: number; nombre: string };

type Pendiente = { id_pedido: number; folio: string; cliente_nombre: string; fecha: string; total: number; estado: string };

type Venta = { id_venta: number; id_pedido: number; folio: string; cliente_nombre: string; fecha: string; subtotal: number; iva: number; total: number; estado: string; estado_pedido: string; monto_cobrado: number };

@Component({

  selector: 'app-ventas',

  standalone: true,

  imports: [FormsModule],

  template: `

    <section class="ventas-page">

      <header class="header">

        <div>

          <span class="eyebrow">PIZZATRONICS / GERENCIA</span>

          <h1>Control de ventas</h1>


        </div>

        <button type="button" class="secondary" [disabled]="cargando() || guardando()" (click)="cargar()">Actualizar</button>

      </header>

      @if (error()) {

        <div class="notice error" role="alert">{{ error() }} <button type="button" (click)="error.set('')">Cerrar</button></div>

      }

      @if (mensaje()) {

        <div class="notice success" role="status">{{ mensaje() }} <button type="button" (click)="mensaje.set('')">Cerrar</button></div>

      }

      <div class="stats">

        <article><span>Ingresos cobrados</span><strong>{{ moneda(ingresos()) }}</strong><small>Pagos completados de ventas registradas</small></article>

        <article><span>Ventas registradas</span><strong>{{ ventas().length }}</strong><small>Historial de ventas</small></article>

        <article><span>Pendientes de cobro</span><strong>{{ pendientes().length }}</strong><small>Pedidos entregados sin venta</small></article>

        <article><span>Importe por cobrar</span><strong>{{ moneda(totalPendiente()) }}</strong><small>Pedidos entregados aún no cobrados</small></article>

      </div>

      <section class="panel">

        <div class="panel-heading">

          <div><h2>Pedidos pendientes de cobro</h2><p>Confirma únicamente pagos que hayas recibido realmente.</p></div>

        </div>

        @if (cargando() && !cargado()) {

          <div class="empty">Consultando pedidos...</div>

        } @else if (!pendientes().length) {

          <div class="empty">No hay pedidos entregados pendientes de cobro.</div>

        } @else {

          <div class="table-wrapper">

            <table>

              <thead><tr><th>Pedido</th><th>Cliente</th><th>Fecha</th><th>Total</th><th>Acción</th></tr></thead>

              <tbody>

                @for (p of pendientes(); track p.id_pedido) {

                  <tr>

                    <td><strong>{{ p.folio }}</strong></td>

                    <td>{{ p.cliente_nombre }}</td>

                    <td>{{ fecha(p.fecha) }}</td>

                    <td class="money">{{ moneda(p.total) }}</td>

                    <td><button type="button" class="primary small" [disabled]="guardando()" (click)="abrirCobro(p)">Registrar cobro</button></td>

                  </tr>

                }

              </tbody>

            </table>

          </div>

        }

      </section>

      <section class="panel">

        <div class="panel-heading"><div><h2>Historial de ventas</h2><p>Ventas registradas y montos efectivamente confirmados.</p></div></div>

        @if (!ventas().length) {

          <div class="empty">Todavía no hay ventas registradas.</div>

        } @else {

          <div class="table-wrapper">

            <table>

              <thead><tr><th>Venta</th><th>Cliente</th><th>Fecha</th><th>Total</th><th>Cobrado</th><th>Estado</th></tr></thead>

              <tbody>

                @for (v of ventas(); track v.id_venta) {

                  <tr>

                    <td><strong>{{ v.folio }}</strong></td>

                    <td>{{ v.cliente_nombre }}</td>

                    <td>{{ fecha(v.fecha) }}</td>

                    <td class="money">{{ moneda(v.total) }}</td>

                    <td class="money">{{ moneda(v.monto_cobrado) }}</td>

                    <td><span class="state" [class.cancelled]="v.estado === 'cancelada'">{{ v.estado }}</span></td>

                  </tr>

                }

              </tbody>

            </table>

          </div>

        }

      </section>

      @if (seleccionado(); as pedido) {

        <div class="modal-backdrop" role="presentation">

          <div class="modal" role="dialog" aria-modal="true" aria-labelledby="cobro-title">

            <header class="modal-header">

              <div><span class="eyebrow">CONFIRMAR PAGO RECIBIDO</span><h2 id="cobro-title">{{ pedido.folio }}</h2></div>

              <button type="button" class="close" [disabled]="guardando()" aria-label="Cerrar" (click)="cerrarCobro()">×</button>

            </header>

            <div class="detail"><span>Cliente</span><strong>{{ pedido.cliente_nombre }}</strong></div>

            <div class="detail"><span>Importe por cobrar</span><strong class="amount">{{ moneda(pedido.total) }}</strong></div>

            <label class="field">Método de pago

              <select [ngModel]="metodoId()" (ngModelChange)="metodoId.set(+$event)" [disabled]="guardando()">

                <option [ngValue]="0">Selecciona un método</option>

                @for (metodo of metodos(); track metodo.id_metodo) {

                  <option [ngValue]="metodo.id_metodo">{{ metodo.nombre }}</option>

                }

              </select>

            </label>

            <label class="field">Referencia (opcional)

              <input type="text" maxlength="150" placeholder="Folio o comprobante, si aplica" [ngModel]="referencia()" (ngModelChange)="referencia.set($event)" [disabled]="guardando()" />

            </label>

            <p class="warning">Confirma el cobro solo si el pago fue recibido. Esta acción no realiza cargos bancarios.</p>

            @if (errorCobro()) { <div class="notice error" role="alert">{{ errorCobro() }}</div> }

            <div class="modal-actions">

              <button type="button" class="secondary" [disabled]="guardando()" (click)="cerrarCobro()">Cancelar</button>

              <button type="button" class="primary" [disabled]="guardando() || metodoId() <= 0" (click)="cobrar()">{{ guardando() ? 'Registrando...' : 'Confirmar cobro recibido' }}</button>

            </div>

          </div>

        </div>

      }

    </section>

  `,

  styles: [`

    :host { display:block; width:100%; min-width:0; color:#302036; }

    * { box-sizing:border-box; }

    button, input, select { font:inherit; }

    button { cursor:pointer; }

    button:disabled { opacity:.55; cursor:not-allowed; }

    .ventas-page { max-width:1400px; margin:0 auto; padding-bottom:32px; }

    .header { display:flex; align-items:center; justify-content:space-between; gap:16px; margin-bottom:25px; }

    .header h1 { font-size:clamp(26px,3.4vw,38px); margin:8px 0; color:#36213e; }

    .header p, .panel-heading p { color:#806b7b; margin:0; }

    .eyebrow { color:#e84f18; letter-spacing:1.5px; font-size:12px; font-weight:800; }

    .stats { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:18px; margin-bottom:24px; }

    .stats article { background:#fff; border:1px solid #efded2; padding:24px; border-radius:18px; display:flex; flex-direction:column; gap:10px; min-width:0; }

    .stats span { font-size:14px; color:#806b7b; }

    .stats strong { color:#4b145b; font-size:clamp(23px,2.5vw,32px); overflow-wrap:anywhere; }

    .stats small { color:#8b778b; font-size:12px; }

    .panel { background:#fff; border:1px solid #efded2; border-radius:18px; padding:26px; margin-bottom:24px; min-width:0; }

    .panel-heading { display:flex; justify-content:space-between; align-items:center; margin-bottom:20px; }

    .panel h2 { margin:0 0 6px; font-size:24px; }

    .table-wrapper { overflow-x:auto; }

    table { width:100%; border-collapse:collapse; min-width:640px; text-align:left; }

    th { background:#fff8e8; font-size:13px; color:#5b345e; }

    td, th { border-bottom:1px solid #f0e7e1; padding:15px 13px; }

    td { color:#433047; font-size:14px; }

    .money { white-space:nowrap; font-weight:700; }

    .empty { text-align:center; padding:35px 12px; color:#87738b; }

    .primary, .secondary { border:0; border-radius:12px; padding:12px 20px; font-weight:700; }

    .primary { background:#4b145b; color:#fff; }

    .primary:hover:not(:disabled) { background:#69237b; }

    .secondary { background:#f5e9fa; color:#4b145b; }

    .small { white-space:nowrap; padding:10px 14px; font-size:13px; }

    .state { text-transform:capitalize; background:#ecf8ed; color:#26713c; border-radius:30px; padding:5px 12px; font-size:12px; }

    .state.cancelled { background:#fff0f0; color:#ad3030; }

    .notice { padding:13px 16px; margin-bottom:18px; border-radius:12px; display:flex; align-items:center; justify-content:space-between; gap:12px; }

    .notice.error { color:#963333; background:#fff0f0; border:1px solid #f1c5c5; }

    .notice.success { color:#22643a; background:#effaf1; border:1px solid #c5e7ce; }

    .notice button { border:0; background:transparent; text-decoration:underline; color:inherit; }

    .modal-backdrop { position:fixed; inset:0; z-index:1000; background:rgba(22,15,28,.63); display:flex; align-items:center; justify-content:center; padding:16px; }

    .modal { width:100%; max-width:520px; max-height:90dvh; overflow:auto; border-radius:22px; background:#fffdfb; padding:28px; box-shadow:0 20px 65px #0003; }

    .modal-header { display:flex; justify-content:space-between; gap:16px; align-items:start; margin-bottom:20px; }

    .modal-header h2 { margin:7px 0 0; }

    .close { font-size:28px; background:transparent; border:0; color:#5c4765; }

    .detail { display:flex; justify-content:space-between; gap:18px; border-bottom:1px solid #ece4e2; padding:12px 0; }

    .detail span { color:#846f83; }

    .detail strong { text-align:right; }

    .amount { font-size:23px; color:#4b145b; }

    .field { display:flex; flex-direction:column; gap:8px; margin-top:18px; font-weight:700; font-size:14px; }

    .field select, .field input { width:100%; border:1px solid #d8cad8; border-radius:12px; padding:13px; background:white; color:#302036; }

    .warning { color:#806b7b; background:#fff7e4; padding:13px; border-radius:12px; font-size:13px; line-height:1.5; }

    .modal-actions { display:flex; justify-content:flex-end; flex-wrap:wrap; gap:10px; margin-top:22px; }

    @media(max-width:1100px) { .stats { grid-template-columns:repeat(2,minmax(0,1fr)); } }

    @media(max-width:640px) { .stats { grid-template-columns:1fr; } .header { align-items:flex-start; flex-direction:column; } .panel { padding:18px; } .modal { padding:20px; } .modal-actions button { flex:1; } }

  `]

})

export class VentasPage implements OnInit, OnDestroy {

  private readonly api = API_URL;

  private intervalo?: ReturnType<typeof setInterval>;

  private consultando = false;

  readonly pendientes = signal<Pendiente[]>([]);

  readonly ventas = signal<Venta[]>([]);

  readonly metodos = signal<Metodo[]>([]);

  readonly cargando = signal(false);

  readonly cargado = signal(false);

  readonly guardando = signal(false);

  readonly error = signal('');

  readonly mensaje = signal('');

  readonly errorCobro = signal('');

  readonly seleccionado = signal<Pendiente | null>(null);

  readonly metodoId = signal(0);

  readonly referencia = signal('');

  readonly ingresos = computed(() => this.ventas().filter(v => v.estado === 'registrada').reduce((s, v) => s + Number(v.monto_cobrado), 0));

  readonly totalPendiente = computed(() => this.pendientes().reduce((s, p) => s + Number(p.total), 0));

  private readonly formato = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

  ngOnInit(): void {

    void this.cargar();

    this.intervalo = setInterval(() => {

      if (!this.seleccionado() && !this.guardando()) void this.cargar();

    }, 10000);

  }

  ngOnDestroy(): void {

    if (this.intervalo) clearInterval(this.intervalo);

  }

  async cargar(): Promise<void> {

    if (this.consultando) return;

    this.consultando = true;

    this.cargando.set(true);

    this.error.set('');

    try {

      const respuestas = await Promise.all([

        fetch(`${this.api}/ventas/pendientes`, { credentials: 'include' }),

        fetch(`${this.api}/ventas`, { credentials: 'include' }),

        fetch(`${this.api}/metodos-pago`, { credentials: 'include' })

      ]);

      if (respuestas.some(r => !r.ok)) throw new Error('No se pudieron consultar los datos de ventas.');

      const [pendientes, ventas, metodos] = await Promise.all(respuestas.map(r => r.json()));

      if (!Array.isArray(pendientes) || !Array.isArray(ventas) || !Array.isArray(metodos)) throw new Error('La API devolvió datos inválidos.');

      this.pendientes.set(pendientes);

      this.ventas.set(ventas);

      this.metodos.set(metodos);

      this.cargado.set(true);

    } catch (e) {

      this.error.set(e instanceof Error ? e.message : 'No se pudo cargar ventas.');

    } finally {

      this.cargando.set(false);

      this.consultando = false;

    }

  }

  abrirCobro(pedido: Pendiente): void {

    this.seleccionado.set(pedido);

    this.metodoId.set(0);

    this.referencia.set('');

    this.errorCobro.set('');

  }

  cerrarCobro(): void {

    if (!this.guardando()) this.seleccionado.set(null);

  }

  async cobrar(): Promise<void> {

    const pedido = this.seleccionado();

    if (!pedido || this.guardando()) return;

    if (!this.metodos().some(m => m.id_metodo === this.metodoId())) {

      this.errorCobro.set('Selecciona un método de pago válido.');

      return;

    }

    this.guardando.set(true);

    this.errorCobro.set('');

    try {

      const res = await fetch(`${this.api}/ventas/cobrar`, {

        method: 'POST',
        credentials: 'include',

        headers: { 'Content-Type': 'application/json' },

        body: JSON.stringify({

          id_pedido: pedido.id_pedido,

          id_metodo: this.metodoId(),

          referencia: this.referencia().trim() || null

        })

      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'No se pudo registrar el cobro.');

      this.seleccionado.set(null);

      this.mensaje.set(`Cobro registrado: ${data.folio} por ${this.moneda(data.total)}.`);

      await this.cargar();

    } catch (e) {

      this.errorCobro.set(e instanceof Error ? e.message : 'No se pudo registrar el cobro.');

    } finally {

      this.guardando.set(false);

    }

  }

  moneda(valor: number): string { return this.formato.format(Number(valor) || 0); }

  fecha(valor: string): string { return new Date(valor).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' }); }

}