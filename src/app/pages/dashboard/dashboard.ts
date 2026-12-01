import { Component, OnInit, OnDestroy, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { API_URL } from '../../core/api';

type Resumen = {
  empleados_activos: number;
  productos_activos: number;
  pedidos_mes: number;
  cobrado_mes: number;
};

type Pedido = {
  id_pedido: number;
  folio: string;
  cliente_nombre: string;
  fecha: string;
  total: number;
  estado: string;
};

type Venta = {
  id_venta: number;
  folio: string;
  fecha: string;
  cliente_nombre: string;
  total: number;
  cobrado: number;
  metodos: string;
};

type Mes = { mes: string; ventas: number; ingresos: number };
type Metodo = { metodo: string; operaciones: number; ingresos: number };
type Empleado = {
  id_empleado: number;
  nombre: string;
  apellido_paterno: string;
  rol: string;
  estado: string;
  fecha_registro: string;
};

type Cancelacion = {
  id_pedido: number;
  folio: string;
  cliente_nombre: string;
  canal: 'sucursal' | 'domicilio';
  fecha_pedido: string;
  fecha_cancelacion: string | null;
  motivo_cancelacion: string | null;
  cancelado_por: number | null;
  responsable: string | null;
  total: number;
};

type Reporte = {
  resumen: Resumen;
  pedidos: Pedido[];
  ventas: Venta[];
  meses: Mes[];
  metodos: Metodo[];
  empleados: Empleado[];
  cancelaciones: Cancelacion[];
  resumen_cancelaciones: { cantidad: number; importe: number };
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="dashboard">
      <header class="cabecera">
        <div>
          <span class="eyebrow">PIZZATRONICS / GERENCIA</span>
          <h1>Panel administrativo</h1>
        </div>
        <div class="acciones-dashboard">
  @if (ultimaActualizacion()) {
    <span class="fecha-actualizacion">
      Actualizado: {{ ultimaActualizacion() }}
    </span>
  }

  <button class="exportar" type="button" [disabled]="!reporte() || exportando()" (click)="descargarExcel()">
    {{ exportando() ? 'Preparando Excel...' : '↓ Descargar Excel' }}
  </button>
  <button class="secondary" type="button" [disabled]="cargando()" (click)="cargar()">
    {{ cargando() ? 'Actualizando...' : '↻ Actualizar datos' }}
  </button>
</div>
      </header>

      <section class="panel" style="margin-bottom:20px">
        <h2>Solicitudes de cancelación</h2>
        @if (errorSolicitudes()) { <p role="alert">{{ errorSolicitudes() }}</p> }
        @for (p of solicitudes(); track p.id_pedido) {
          <article style="border:1px solid #eedfc5;border-radius:12px;padding:16px;margin:12px 0">
            <strong>{{ p.folio }}</strong> · {{ p.estado }} · Empleado #{{ p.solicitud_por }}
            <p>{{ p.solicitud_motivo }}</p>
            <label>Mensaje de gerencia<textarea #mensaje maxlength="500" rows="3" style="display:block;width:100%;margin:8px 0"></textarea></label>
            <label>Destinatario <select #destino><option value="cocina">Cocina</option><option value="cliente">Cliente</option></select></label>
            <p>Si eliges cliente, el mensaje de sucursal será visible en el tablero público. No incluyas datos privados.</p>
            <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:12px">
              <button type="button" class="secondary" [disabled]="resolviendo()" (click)="resolver(p.id_pedido, true, mensaje.value, destino.value)">Aprobar cancelación</button>
              <button type="button" class="secondary" [disabled]="resolviendo()" (click)="resolver(p.id_pedido, false, mensaje.value, destino.value)">Rechazar cancelación</button>
            </div>
          </article>
        } @empty { <p>No hay solicitudes pendientes.</p> }
      </section>
      @if (error()) {
        <div class="aviso" role="alert">{{ error() }}</div>
      }

      @if (cargando() && !reporte()) {
        <div class="vacio">Consultando información del negocio...</div>
      }

      @if (reporte(); as datos) {
        <div class="indicadores">
          <article><span>Ingresos cobrados del mes</span><strong>{{ moneda(datos.resumen.cobrado_mes) }}</strong><small>Pagos completados</small></article>
          <article><span>Pedidos del mes</span><strong>{{ datos.resumen.pedidos_mes }}</strong><small>Pedidos registrados</small></article>
          <article><span>Empleados activos</span><strong>{{ datos.resumen.empleados_activos }}</strong><small>Personal habilitado</small></article>
          <article><span>Productos activos</span><strong>{{ datos.resumen.productos_activos }}</strong><small>Catálogo disponible</small></article>
        </div>

        <section class="graficos">
          <div class="grafico-titulo">
            <div>
              <span class="eyebrow">ANÁLISIS DEL NEGOCIO</span>
              <h2>Indicadores visuales</h2>
            </div>
            <span class="grafico-periodo">Periodo reciente</span>
          </div>
          <div class="graficos-grid">
            <section class="panel grafico-panel">
              <h3>Ingresos por mes</h3>
              <p>Evolución de ingresos cobrados.</p>
              <div class="chart-columns" role="img" aria-label="Ingresos por mes">
                @for (m of datos.meses; track m.mes) {
                  <div class="chart-column">
                    <span class="chart-value">{{ moneda(m.ingresos) }}</span>
                    <div class="chart-column-track"><span class="chart-column-fill" [style.height.%]="porcentaje(m.ingresos, maxIngresosMes())"></span></div>
                    <span class="chart-label">{{ mesCorto(m.mes) }}</span>
                  </div>
                } @empty { <div class="chart-empty">Todavía no hay ingresos en el periodo.</div> }
              </div>
            </section>
            <section class="panel grafico-panel">
              <h3>Ventas por mes</h3>
              <p>Número de ventas registradas.</p>
              <div class="chart-columns" role="img" aria-label="Cantidad de ventas por mes">
                @for (m of datos.meses; track m.mes) {
                  <div class="chart-column">
                    <span class="chart-value">{{ m.ventas }}</span>
                    <div class="chart-column-track"><span class="chart-column-fill naranja" [style.height.%]="porcentaje(m.ventas, maxVentasMes())"></span></div>
                    <span class="chart-label">{{ mesCorto(m.mes) }}</span>
                  </div>
                } @empty { <div class="chart-empty">Todavía no hay ventas en el periodo.</div> }
              </div>
            </section>
            <section class="panel grafico-panel">
              <h3>Ingresos por método de pago</h3>
              <p>Distribución de importes cobrados.</p>
              <div class="chart-rows">
                @for (m of datos.metodos; track m.metodo) {
                  <div class="chart-row">
                    <div class="chart-row-heading"><span>{{ m.metodo }}</span><strong>{{ moneda(m.ingresos) }}</strong></div>
                    <div class="chart-track"><span class="chart-fill" [style.width.%]="porcentaje(m.ingresos, maxMetodos())"></span></div>
                  </div>
                } @empty { <div class="chart-empty">No hay pagos registrados en el periodo.</div> }
              </div>
            </section>
            <section class="panel grafico-panel">
              <h3>Estado de los pedidos</h3>
              <p>Distribución de los 25 pedidos más recientes.</p>
              <div class="chart-rows">
                @for (e of estadosPedidos(); track e.nombre) {
                  <div class="chart-row">
                    <div class="chart-row-heading"><span>{{ nombreEstado(e.nombre) }}</span><strong>{{ e.cantidad }} pedidos</strong></div>
                    <div class="chart-track"><span class="chart-fill naranja" [style.width.%]="porcentaje(e.cantidad, maxEstados())"></span></div>
                  </div>
                } @empty { <div class="chart-empty">No hay pedidos recientes.</div> }
              </div>
            </section>
            <section class="panel grafico-panel">
              <h3>Personal por rol</h3>
              <p>Distribución de empleados registrados por función.</p>
              <div class="chart-rows">
                @for (e of rolesEmpleados(); track e.nombre) {
                  <div class="chart-row">
                    <div class="chart-row-heading"><span>{{ e.nombre }}</span><strong>{{ e.cantidad }}</strong></div>
                    <div class="chart-track"><span class="chart-fill verde" [style.width.%]="porcentaje(e.cantidad, maxRoles())"></span></div>
                  </div>
                } @empty { <div class="chart-empty">No hay empleados registrados.</div> }
              </div>
            </section>
          </div>
        </section>

        <div class="informacion">
          <section class="panel">
            <h2>Ventas por mes</h2>
            <p>Últimos tres meses calendario, con datos registrados.</p>
            <div class="tabla-wrap"><table>
              <thead><tr><th>Mes</th><th>Ventas</th><th>Ingresos cobrados</th></tr></thead>
              <tbody>
                @for (m of datos.meses; track m.mes) {
                  <tr><td>{{ mes(m.mes) }}</td><td>{{ m.ventas }}</td><td class="importe">{{ moneda(m.ingresos) }}</td></tr>
                } @empty { <tr><td colspan="3" class="vacio">Sin ventas en este periodo</td></tr> }
              </tbody>
            </table></div>
          </section>

          <section class="panel">
            <h2>Ingresos por método de pago</h2>
            <p>Efectivo, tarjeta y transferencia, según lo registrado.</p>
            <div class="tabla-wrap"><table>
              <thead><tr><th>Método</th><th>Pagos</th><th>Importe</th></tr></thead>
              <tbody>
                @for (m of datos.metodos; track m.metodo) {
                  <tr><td>{{ m.metodo }}</td><td>{{ m.operaciones }}</td><td class="importe">{{ moneda(m.ingresos) }}</td></tr>
                } @empty { <tr><td colspan="3" class="vacio">Sin pagos en este periodo</td></tr> }
              </tbody>
            </table></div>
          </section>
        </div>

        <section class="panel">
          <h2>Historial de ventas</h2>
          <p>Últimas 25 ventas registradas, con el método de pago utilizado.</p>
          <div class="tabla-wrap"><table>
            <thead><tr><th>Folio</th><th>Cliente</th><th>Fecha</th><th>Total</th><th>Cobrado</th><th>Método</th></tr></thead>
            <tbody>
              @for (v of datos.ventas; track v.id_venta) {
                <tr><td class="fuerte">{{ v.folio }}</td><td>{{ v.cliente_nombre }}</td><td>{{ fecha(v.fecha) }}</td><td class="importe">{{ moneda(v.total) }}</td><td class="importe">{{ moneda(v.cobrado) }}</td><td>{{ v.metodos }}</td></tr>
              } @empty { <tr><td colspan="6" class="vacio">Todavía no hay ventas registradas</td></tr> }
            </tbody>
          </table></div>
        </section>

        <section class="panel cancelaciones-panel">
          <div class="encabezado-tabla">
            <div>
              <span class="eyebrow">CONTROL DE OPERACIONES</span>
              <h2>Pedidos cancelados</h2>
              <p>Consulta las últimas 100 cancelaciones, su responsable y el motivo registrado.</p>
            </div>
            <div class="cancelaciones-resumen">
              <div><span>Total de cancelaciones</span><strong>{{ datos.resumen_cancelaciones?.cantidad ?? 0 }}</strong></div>
              <div><span>Importe de pedidos cancelados</span><strong>{{ moneda(datos.resumen_cancelaciones?.importe ?? 0) }}</strong></div>
            </div>
          </div>
          <div class="tabla-wrap"><table>
            <thead><tr><th>Folio</th><th>Cliente</th><th>Modalidad</th><th>Fecha del pedido</th><th>Fecha de cancelación</th><th>Importe</th><th>Responsable</th><th>Motivo</th></tr></thead>
            <tbody>
              @for (p of datos.cancelaciones ?? []; track p.id_pedido) {
                <tr>
                  <td class="fuerte">{{ p.folio }}</td>
                  <td>{{ p.cliente_nombre }}</td>
                  <td>{{ p.canal === 'domicilio' ? 'Domicilio' : 'Sucursal' }}</td>
                  <td>{{ fecha(p.fecha_pedido) }}</td>
                  <td>{{ p.fecha_cancelacion ? fecha(p.fecha_cancelacion) : 'Sin registro' }}</td>
                  <td class="importe">{{ moneda(p.total) }}</td>
                  <td>{{ p.responsable || (p.cancelado_por ? 'Empleado #' + p.cancelado_por : 'Sin registro') }}</td>
                  <td class="motivo-cancelacion">{{ p.motivo_cancelacion || 'Sin motivo registrado' }}</td>
                </tr>
              } @empty {
                <tr><td colspan="8" class="vacio">No hay pedidos cancelados.</td></tr>
              }
            </tbody>
          </table></div>
          <p class="cancelaciones-nota">El importe corresponde al valor del pedido cancelado; no representa necesariamente un cobro o reembolso.</p>
        </section>

        <section class="panel">
          <h2>Historial de pedidos</h2>
          <p>Últimos 25 pedidos, de todos los estados.</p>
          <div class="tabla-wrap"><table>
            <thead><tr><th>Folio</th><th>Cliente</th><th>Fecha</th><th>Total</th><th>Estado</th></tr></thead>
            <tbody>
              @for (p of datos.pedidos; track p.id_pedido) {
                <tr><td class="fuerte">{{ p.folio }}</td><td>{{ p.cliente_nombre }}</td><td>{{ fecha(p.fecha) }}</td><td class="importe">{{ moneda(p.total) }}</td><td><span class="estado">{{ p.estado }}</span></td></tr>
              } @empty { <tr><td colspan="5" class="vacio">Todavía no hay pedidos registrados</td></tr> }
            </tbody>
          </table></div>
        </section>

        <section class="panel">
          <div class="encabezado-tabla">
            <div><h2>Personal y roles</h2><p>Empleados registrados en PizzaTronics.</p></div>
            <a routerLink="/admin/empleados" class="enlace">Administrar empleados</a>
          </div>
          <div class="tabla-wrap"><table>
            <thead><tr><th>Empleado</th><th>Rol</th><th>Estado</th><th>Registro</th></tr></thead>
            <tbody>
              @for (e of datos.empleados; track e.id_empleado) {
                <tr><td class="fuerte">{{ e.nombre }} {{ e.apellido_paterno }}</td><td>{{ e.rol }}</td><td><span class="estado" [class.inactivo]="e.estado === 'inactivo'">{{ e.estado }}</span></td><td>{{ fecha(e.fecha_registro) }}</td></tr>
              } @empty { <tr><td colspan="4" class="vacio">Sin empleados</td></tr> }
            </tbody>
          </table></div>
        </section>
      }
    </section>
  `,
  styles: [`
    :host { display:block; min-width:0; color:#302036; }
    * { box-sizing:border-box; }
    .dashboard { max-width:1500px; margin:auto; padding-bottom:35px; }
    .cabecera { display:flex; justify-content:space-between; align-items:center; gap:16px; margin-bottom:26px; }
    .eyebrow { color:#e84f18; font-size:12px; font-weight:800; letter-spacing:1.5px; }
    h1 { margin:9px 0; font-size:clamp(27px,3vw,38px); color:#351a41; }
    h2 { margin:0 0 6px; font-size:21px; color:#32203a; }
    p { margin:0; color:#8c7d8d; font-size:14px; line-height:1.5; }
    .secondary, .enlace { padding:11px 16px; border:0; border-radius:11px; background:#f2e5f4; color:#4b145b; font-weight:700; cursor:pointer; text-decoration:none; font-size:13px; white-space:nowrap; }
    .indicadores { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:18px; margin-bottom:22px; }
    .indicadores article { background:#fff; border:1px solid #efded2; border-radius:18px; padding:22px; display:flex; flex-direction:column; gap:10px; min-width:0; }
    .indicadores span { font-size:13px; color:#867587; }
    .indicadores strong { font-size:clamp(24px,2.6vw,32px); color:#4b145b; overflow-wrap:anywhere; }
    .indicadores small { color:#988997; font-size:12px; }
    .exportar { padding:11px 18px; border:0; border-radius:11px; background:#4b145b; color:#fff; font-weight:800; cursor:pointer; white-space:nowrap; font-size:13px; }
    .exportar:disabled { opacity:.5; cursor:not-allowed; }
    .graficos { margin-bottom:8px; }
    .grafico-titulo { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin:5px 0 18px; }
    .grafico-titulo h2 { margin:5px 0; font-size:25px; }
    .grafico-periodo { padding:8px 14px; border-radius:99px; background:#fff7e9; color:#784965; font-weight:700; font-size:12px; }
    .graficos-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:18px; }
    .grafico-panel { margin-bottom:0; min-height:245px; }
    .grafico-panel h3 { margin:0 0 5px; font-size:19px; color:#4b145b; }
    .grafico-panel > p { margin-bottom:20px; }
    .chart-columns { display:flex; align-items:stretch; gap:20px; min-height:165px; }
    .chart-column { flex:1; min-width:0; text-align:center; display:flex; flex-direction:column; align-items:center; justify-content:flex-end; }
    .chart-value { font-size:11px; font-weight:800; color:#5c4463; white-space:nowrap; margin-bottom:6px; }
    .chart-column-track { display:flex; align-items:flex-end; height:112px; width:min(100%,90px); background:#faf4ef; border-radius:10px 10px 4px 4px; overflow:hidden; }
    .chart-column-fill { width:100%; background:#6d2a7f; min-height:0; border-radius:10px 10px 0 0; }
    .chart-column-fill.naranja { background:#e84f18; }
    .chart-label { font-size:11px; color:#6e586d; font-weight:700; margin-top:9px; }
    .chart-rows { display:flex; flex-direction:column; gap:15px; }
    .chart-row-heading { display:flex; justify-content:space-between; align-items:center; gap:12px; font-size:13px; color:#604c63; margin-bottom:6px; }
    .chart-row-heading strong { color:#4b145b; white-space:nowrap; }
    .chart-track { height:13px; border-radius:99px; background:#f7f0f2; overflow:hidden; }
    .chart-fill { display:block; height:100%; border-radius:99px; background:#6d2a7f; }
    .chart-fill.naranja { background:#e84f18; }
    .chart-fill.verde { background:#239b6d; }
    .chart-empty { display:flex; align-items:center; justify-content:center; flex:1; color:#9a8b93; font-size:13px; text-align:center; padding:30px 0; }
    .cancelaciones-panel .encabezado-tabla { margin-bottom:20px; }
    .cancelaciones-resumen { display:flex; flex-wrap:wrap; gap:12px; }
    .cancelaciones-resumen > div { display:flex; flex-direction:column; gap:6px; padding:12px 18px; min-width:180px; background:#fff7e9; border-radius:13px; }
    .cancelaciones-resumen span { color:#806e7e; font-size:12px; }
    .cancelaciones-resumen strong { color:#4b145b; font-size:23px; }
    .motivo-cancelacion { min-width: 200px; max-width: 360px; white-space: normal; overflow-wrap: anywhere; }
    .cancelaciones-panel table { min-width: 1100px; }
    .cancelaciones-nota { margin-top:14px !important; font-size:12px; }
    .informacion { display:grid; grid-template-columns:1fr 1fr; gap:20px; }
    .panel { min-width:0; background:#fff; border:1px solid #efded2; border-radius:18px; padding:24px; margin-bottom:20px; }
    .panel > p, .encabezado-tabla p { margin-bottom:18px; }
    .tabla-wrap { width:100%; overflow-x:auto; }
    table { width:100%; border-collapse:collapse; text-align:left; min-width:520px; }
    th { background:#fff7e9; color:#5b3b61; font-size:12px; }
    th,td { border-bottom:1px solid #f0e8e5; padding:13px 12px; }
    td { font-size:13px; color:#57445a; }
    .fuerte { font-weight:700; color:#39233f; }
    .importe { font-weight:700; white-space:nowrap; }
    .estado { display:inline-block; padding:5px 9px; border-radius:15px; color:#286b42; background:#e7f6ec; text-transform:capitalize; font-size:12px; }
    .estado.inactivo { color:#a23737; background:#ffecec; }
    .encabezado-tabla { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; }
    .aviso { background:#fff0f0; color:#a42f2f; border:1px solid #f2c6c6; padding:14px; border-radius:12px; margin-bottom:16px; }
    .vacio { text-align:center; color:#897889; padding:24px; }
    @media(max-width:1100px) { .indicadores { grid-template-columns:repeat(2,minmax(0,1fr)); } .informacion { grid-template-columns:1fr; } }
    @media(max-width:760px) { .graficos-grid { grid-template-columns:1fr; } }
    @media(max-width:640px) { .cabecera { align-items:flex-start; flex-direction:column; } .indicadores { grid-template-columns:1fr; } .panel { padding:16px; } .chart-columns { gap:8px; } .chart-value { font-size:10px; } }
    .acciones-dashboard {
  display: flex;
  align-items: center;
  gap: 14px;
}

.fecha-actualizacion {
  color: #887888;
  font-size: 12px;
  white-space: nowrap;
}

@media (max-width: 640px) {
  .acciones-dashboard {
    flex-wrap: wrap;
  }
}
    `]
})
export class Dashboard implements OnInit, OnDestroy {
  readonly reporte = signal<Reporte | null>(null);
  readonly cargando = signal(false);
  readonly error = signal('');
  readonly ultimaActualizacion = signal('');
  readonly exportando = signal(false);
  readonly maxIngresosMes = computed(() => this.maximo(this.reporte()?.meses.map(m => m.ingresos) ?? []));
  readonly maxVentasMes = computed(() => this.maximo(this.reporte()?.meses.map(m => m.ventas) ?? []));
  readonly maxMetodos = computed(() => this.maximo(this.reporte()?.metodos.map(m => m.ingresos) ?? []));
  readonly estadosPedidos = computed(() => this.agrupar(this.reporte()?.pedidos ?? [], p => p.estado));
  readonly rolesEmpleados = computed(() => this.agrupar(this.reporte()?.empleados ?? [], e => e.rol));
  readonly maxEstados = computed(() => this.maximo(this.estadosPedidos().map(e => e.cantidad)));
  readonly maxRoles = computed(() => this.maximo(this.rolesEmpleados().map(e => e.cantidad)));

  private readonly formato = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN'
  });

  readonly solicitudes = signal<{id_pedido:number;folio:string;estado:string;solicitud_por:number;solicitud_motivo:string}[]>([]);
  readonly errorSolicitudes = signal('');
  readonly resolviendo = signal(false);
  private relojSolicitudes?: ReturnType<typeof setInterval>;
  ngOnInit(): void {
    void this.cargar();
    void this.cargarSolicitudes();
    this.relojSolicitudes = setInterval(() => void this.cargarSolicitudes(), 5000);
  }
  ngOnDestroy(): void { clearInterval(this.relojSolicitudes); }
  async cargarSolicitudes(): Promise<void> {
    try {
      const r = await fetch(`${API_URL}/pedidos/solicitudes-cancelacion`, {credentials:'include',cache:'no-store'});
      const datos = await r.json();
      if (!r.ok || !Array.isArray(datos)) throw new Error(datos.error || 'No se pudieron consultar las solicitudes.');
      this.solicitudes.set(datos);
    } catch(e) { this.errorSolicitudes.set(e instanceof Error ? e.message : 'Error de conexión.'); }
  }
  async resolver(id:number, aprobar:boolean, motivo:string, destino:string): Promise<void> {
    if (this.resolviendo()) return;
    if (motivo.trim().length < 5) { this.errorSolicitudes.set('Escribe un mensaje de al menos 5 caracteres.'); return; }
    this.resolviendo.set(true);
    this.errorSolicitudes.set('');
    try {
      const r = await fetch(`${API_URL}/pedidos/${id}/${aprobar ? 'estado' : 'rechazar-cancelacion'}`, {method:'PATCH', credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({estado:'cancelado',motivo:motivo.trim(),destino})});
      const datos = await r.json();
      if (!r.ok) throw new Error(datos.error || 'No se pudo resolver.');
      await this.cargarSolicitudes();
      await this.cargar();
    } catch(e) { this.errorSolicitudes.set(e instanceof Error ? e.message : 'Error de conexión.'); }
    finally { this.resolviendo.set(false); }
  }

  
async cargar(): Promise<void> {
  if (this.cargando()) {
    return;
  }

  this.cargando.set(true);
  this.error.set('');

  try {
    const respuesta = await fetch(
      `${API_URL}/reportes/gerencia`,
      {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store'
      }
    );

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(
        datos.error || 'No se pudo actualizar el reporte'
      );
    }

    this.reporte.set(datos as Reporte);

    this.ultimaActualizacion.set(
      new Date().toLocaleTimeString('es-MX', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    );

  } catch (e) {
    this.error.set(
      e instanceof Error
        ? e.message
        : 'Error al actualizar los datos'
    );
  } finally {
    this.cargando.set(false);
  }
}

  private maximo(valores: number[]): number {
    return Math.max(1, ...valores.map(valor => Number(valor) || 0));
  }

  porcentaje(valor: number, maximo: number): number {
    return Math.max(0, Math.min(100, ((Number(valor) || 0) / (maximo || 1)) * 100));
  }

  private agrupar<T>(items: T[], clave: (item: T) => string): { nombre: string; cantidad: number }[] {
    const valores = new Map<string, number>();
    for (const item of items) {
      const nombre = clave(item) || 'Sin clasificar';
      valores.set(nombre, (valores.get(nombre) ?? 0) + 1);
    }
    return [...valores.entries()]
      .map(([nombre, cantidad]) => ({ nombre, cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad);
  }

  nombreEstado(valor: string): string {
    return valor.replace(/_/g, ' ').replace(/\b\p{L}/gu, letra => letra.toLocaleUpperCase('es-MX'));
  }

  mesCorto(valor: string): string {
    if (!/^\d{4}-\d{2}$/.test(valor)) return valor;
    const [anio, numero] = valor.split('-').map(Number);
    return new Intl.DateTimeFormat('es-MX', { month: 'short', year: '2-digit' }).format(new Date(anio, numero - 1, 1));
  }

  async descargarExcel(): Promise<void> {
    if (!this.reporte() || this.exportando()) return;
    this.exportando.set(true);
    this.error.set('');
    try {
      const respuesta = await fetch(`${API_URL}/reportes/gerencia/excel`, {
        credentials: 'include',
        cache: 'no-store'
      });
      if (!respuesta.ok) {
        const datos = await respuesta.json().catch(() => ({}));
        throw new Error(datos.error || 'No se pudo generar el archivo Excel.');
      }
      const archivo = await respuesta.blob();
      const url = URL.createObjectURL(archivo);
      const enlace = document.createElement('a');
      enlace.href = url;
      enlace.download = `PizzaTronics_Reporte_Gerencial_${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'No se pudo descargar el reporte Excel.');
    } finally {
      this.exportando.set(false);
    }
  }

  moneda(valor: number): string {
    return this.formato.format(Number(valor) || 0);
  }

  fecha(valor: string): string {
    if (!valor) return '—';
    return new Date(valor).toLocaleString('es-MX', {
      dateStyle: 'short',
      timeStyle: 'short'
    });
  }

  
mes(valor: string): string {
  if (!valor || !/^\d{4}-\d{2}$/.test(valor)) {
    return valor || 'Sin fecha';
  }

  const [anio, numeroMes] = valor.split('-').map(Number);

  if (numeroMes < 1 || numeroMes > 12) {
    return valor;
  }

  return new Intl.DateTimeFormat('es-MX', {
    month: 'long',
    year: 'numeric'
  }).format(new Date(anio, numeroMes - 1, 1));
}
}
