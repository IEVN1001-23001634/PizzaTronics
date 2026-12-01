import { Component, OnDestroy, OnInit, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { API_URL } from '../../core/api';

type TipoMovimiento = 'entrada' | 'salida' | 'ajuste';
interface Proveedor { id_proveedor: number; nombre: string; contacto: string | null; telefono: string | null; estado: string; }
interface ReferenciaProveedor { id_proveedor: number; nombre: string; }
interface Bebida { id_producto: number; nombre: string; stock_actual: number; stock_minimo: number; costo_unitario: number; }
interface MovimientoBebida { id_movimiento: number; producto: string; tipo: TipoMovimiento; cantidad: number; stock_anterior: number; stock_nuevo: number; motivo: string | null; fecha: string; }

interface Ingrediente {
  id_ingrediente: number;
  id_unidad: number;
  nombre: string;
  stock_actual: number;
  stock_minimo: number;
  costo_unitario: number;
  activo: boolean;
  fecha_registro: string;
  proveedores: ReferenciaProveedor[];
  unidad?: string;
}

interface UnidadMedida {
  id_unidad: number;
  nombre: string;
  abreviatura: string;
}

interface Movimiento {
  id_movimiento: number;
  id_ingrediente: number;
  ingrediente: string;
  tipo: TipoMovimiento;
  cantidad: number;
  stock_anterior: number;
  stock_nuevo: number;
  motivo: string | null;
  fecha: string;
}

@Component({
  selector: 'app-inventario',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="inventario">
      <header class="cabecera">
        <div>
          <span class="eyebrow">PIZZATRONICS / ALMACÉN</span>
          <h1>Control de inventario</h1>

        </div>
        <div class="acciones-cabecera">
          @if (pestana() === 'ingredientes') { <button type="button" class="btn-sec" (click)="abrirProveedor()">+ Proveedor</button><button type="button" class="btn-principal" (click)="abrirNuevo()">+ Agregar insumo</button> }
          <button type="button" class="btn-sec" (click)="actualizarPanel()" [disabled]="cargando()">Actualizar</button>
        </div>
      </header>

      @if (error()) {
        <div class="alerta error" role="alert">{{ error() }}</div>
      }
      @if (mensaje()) {
        <div class="alerta exito" role="status">{{ mensaje() }}</div>
      }

      <div class="tabs-inventario">
        <button type="button" [class.activo]="pestana() === 'ingredientes'" (click)="cambiarPestana('ingredientes')">Ingredientes</button>
        <button type="button" [class.activo]="pestana() === 'bebidas'" (click)="cambiarPestana('bebidas')">Bebidas y productos terminados</button>
      </div>
      @if (pestana() === 'ingredientes') {
      <div class="indicadores">
        <article><span>Ingredientes activos</span><strong>{{ activos().length }}</strong></article>
        <article><span>Stock bajo</span><strong>{{ bajos().length }}</strong></article>
        <article><span>Sin existencias</span><strong>{{ agotados().length }}</strong></article>
        <article><span>Valor estimado del stock</span><strong>{{ moneda(valorInventario()) }}</strong></article>
      </div>

      <div class="panel">
        <div class="panel-top">
          <div>
            <h2>Ingredientes</h2>
            <p>Registra entradas, salidas o ajustes de existencias.</p>
          </div>
          <input type="search" aria-label="Buscar ingrediente" placeholder="Buscar ingrediente..." [ngModel]="busqueda()" (ngModelChange)="busqueda.set($event)" />
        </div>
        <div class="tabla-scroll">
          <table>
            <thead><tr><th>Ingrediente</th><th>Proveedor</th><th>Stock actual</th><th>Mínimo</th><th>Costo unitario</th><th>Estado</th><th>Acción</th></tr></thead>
            <tbody>
              @for (item of filtrados(); track item.id_ingrediente) {
                <tr>
                  <td><strong>{{ item.nombre }}</strong><small>{{ etiquetaUnidad(item.id_unidad) }}</small></td>
                  <td>{{ nombresProveedores(item) }}</td>
                  <td>{{ numero(item.stock_actual) }} {{ abreviaturaUnidad(item.id_unidad) }}</td>
                  <td>{{ numero(item.stock_minimo) }} {{ abreviaturaUnidad(item.id_unidad) }}</td>
                  <td>{{ moneda(item.costo_unitario) }}</td>
                  <td><span class="estado" [class.bajo]="item.activo && item.stock_actual <= item.stock_minimo" [class.inactivo]="!item.activo">{{ !item.activo ? 'Inactivo' : item.stock_actual === 0 ? 'Agotado' : item.stock_actual <= item.stock_minimo ? 'Stock bajo' : 'Disponible' }}</span></td>
                  <td><div class="botones"><button type="button" class="btn-principal" [disabled]="!item.activo" (click)="abrir(item)">Movimiento</button><button type="button" class="btn-sec" (click)="abrirEdicion(item)">Editar</button></div></td>
                </tr>
              } @empty {
                <tr><td colspan="7" class="vacio">{{ cargando() ? 'Cargando...' : 'No hay ingredientes para mostrar.' }}</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel">
        <div class="panel-top">
          <div><h2>Movimientos recientes</h2><p>Historial de las últimas 50 operaciones de inventario.</p></div>
        </div>
        <div class="tabla-scroll">
          <table>
            <thead><tr><th>Fecha</th><th>Ingrediente</th><th>Tipo</th><th>Cantidad</th><th>Anterior</th><th>Nuevo</th><th>Motivo</th></tr></thead>
            <tbody>
              @for (mov of movimientos(); track mov.id_movimiento) {
                <tr><td>{{ fecha(mov.fecha) }}</td><td>{{ mov.ingrediente }}</td><td>{{ etiquetaTipo(mov.tipo) }}</td><td>{{ numero(mov.cantidad) }}</td><td>{{ numero(mov.stock_anterior) }}</td><td>{{ numero(mov.stock_nuevo) }}</td><td>{{ mov.motivo || '—' }}</td></tr>
              } @empty {
                <tr><td colspan="7" class="vacio">No hay movimientos registrados.</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
      } @else {
        <div class="indicadores">
          <article><span>Bebidas registradas</span><strong>{{ bebidas().length }}</strong></article>
          <article><span>Stock bajo</span><strong>{{ bebidasBajas().length }}</strong></article>
          <article><span>Agotadas</span><strong>{{ bebidasAgotadas().length }}</strong></article>
          <article><span>Valor estimado</span><strong>{{ moneda(valorBebidas()) }}</strong></article>
        </div>
        <div class="panel">
          <div class="panel-top"><div><h2>Bebidas y productos terminados</h2><p>Existencias en piezas, sin recetas de preparación.</p></div></div>
          <div class="tabla-scroll"><table>
            <thead><tr><th>Producto</th><th>Stock</th><th>Mínimo</th><th>Costo</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
              @for (b of bebidas(); track b.id_producto) {
                <tr>
                  <td><strong>{{ b.nombre }}</strong></td><td>{{ numero(b.stock_actual) }} pzas</td>
                  <td>{{ numero(b.stock_minimo) }} pzas</td><td>{{ moneda(b.costo_unitario) }}</td>
                  <td><span class="estado" [class.bajo]="b.stock_actual <= b.stock_minimo">{{ b.stock_actual === 0 ? 'Agotado' : b.stock_actual <= b.stock_minimo ? 'Stock bajo' : 'Disponible' }}</span></td>
                  <td><div class="botones"><button type="button" class="btn-principal" (click)="abrirMovimientoBebida(b)">Movimiento</button><button type="button" class="btn-sec" (click)="abrirEdicionBebida(b)">Editar</button></div></td>
                </tr>
              } @empty { <tr><td colspan="6" class="vacio">No hay bebidas disponibles.</td></tr> }
            </tbody>
          </table></div>
        </div>
        <div class="panel"><div class="panel-top"><div><h2>Movimientos de bebidas</h2><p>Últimas 50 operaciones registradas.</p></div></div>
          <div class="tabla-scroll"><table><thead><tr><th>Fecha</th><th>Producto</th><th>Tipo</th><th>Piezas</th><th>Anterior</th><th>Nuevo</th><th>Motivo</th></tr></thead><tbody>
            @for (m of movimientosBebidas(); track m.id_movimiento) {
              <tr><td>{{ fecha(m.fecha) }}</td><td>{{ m.producto }}</td><td>{{ etiquetaTipo(m.tipo) }}</td><td>{{ numero(m.cantidad) }}</td><td>{{ numero(m.stock_anterior) }}</td><td>{{ numero(m.stock_nuevo) }}</td><td>{{ m.motivo || '—' }}</td></tr>
            } @empty { <tr><td colspan="7" class="vacio">No hay movimientos de bebidas.</td></tr> }
          </tbody></table></div>
        </div>
      }
    </section>

    @if (bebidaMovimiento(); as b) {
      <div class="fondo-modal"><section class="modal" role="dialog" aria-modal="true" aria-label="Movimiento de bebida">
        <div class="modal-top"><div><h2>Movimiento de bebida</h2><p>{{ b.nombre }}</p></div><button type="button" class="cerrar" [disabled]="guardandoBebida()" (click)="bebidaMovimiento.set(null)">×</button></div>
        <div class="stock-info">Existencias actuales: <strong>{{ numero(b.stock_actual) }} piezas</strong></div>
        <form (ngSubmit)="guardarMovimientoBebida()">
          <label>Operación<select name="tipoBebida" [(ngModel)]="tipoBebida"><option value="entrada">Entrada</option><option value="salida">Salida</option><option value="ajuste">Ajuste de stock final</option></select></label>
          <label>{{ tipoBebida === 'ajuste' ? 'Existencia final (piezas)' : 'Cantidad (piezas)' }}<input name="cantidadBebida" type="number" min="0" step="1" [(ngModel)]="cantidadBebida" required /></label>
          <label>Motivo<input name="motivoBebida" maxlength="250" [(ngModel)]="motivoBebida" /></label>
          @if (errorBebida()) { <p class="alerta error">{{ errorBebida() }}</p> }
          <div class="botones"><button type="button" class="btn-sec" [disabled]="guardandoBebida()" (click)="bebidaMovimiento.set(null)">Cancelar</button><button type="submit" class="btn-principal" [disabled]="guardandoBebida()">{{ guardandoBebida() ? 'Guardando...' : 'Guardar movimiento' }}</button></div>
        </form>
      </section></div>
    }
    @if (bebidaEditando(); as b) {
      <div class="fondo-modal"><section class="modal" role="dialog" aria-modal="true" aria-label="Editar bebida">
        <div class="modal-top"><div><h2>Editar bebida</h2><p>{{ b.nombre }}</p></div><button type="button" class="cerrar" [disabled]="guardandoBebida()" (click)="bebidaEditando.set(null)">×</button></div>
        <form (ngSubmit)="guardarEdicionBebida()">
          <label>Existencia mínima (piezas)<input name="minimoBebida" type="number" min="0" step="1" [(ngModel)]="minimoBebida" required /></label>
          <label>Costo por pieza (MXN)<input name="costoBebida" type="number" min="0" step="0.01" [(ngModel)]="costoBebida" required /></label>
          @if (errorBebida()) { <p class="alerta error">{{ errorBebida() }}</p> }
          <div class="botones"><button type="button" class="btn-sec" [disabled]="guardandoBebida()" (click)="bebidaEditando.set(null)">Cancelar</button><button type="submit" class="btn-principal" [disabled]="guardandoBebida()">{{ guardandoBebida() ? 'Guardando...' : 'Guardar cambios' }}</button></div>
        </form>
      </section></div>
    }

    @if (proveedorVisible()) {
      <div class="fondo-modal"><section class="modal" role="dialog" aria-modal="true" aria-label="Registrar proveedor">
        <div class="modal-top"><div><h2>Nuevo proveedor</h2><p>Agrega la empresa que suministra los productos.</p></div><button class="cerrar" type="button" (click)="proveedorVisible.set(false)">×</button></div>
        <form (ngSubmit)="guardarProveedor()">
          <label>Nombre o razón social<input name="proveedorNombre" [(ngModel)]="proveedorNombre" maxlength="150" required /></label>
          <label>Persona de contacto<input name="proveedorContacto" [(ngModel)]="proveedorContacto" maxlength="150" /></label>
          <label>Teléfono<input name="proveedorTelefono" [(ngModel)]="proveedorTelefono" maxlength="20" /></label>
          @if (errorProveedor()) { <p class="alerta error" role="alert">{{ errorProveedor() }}</p> }
          <div class="botones"><button class="btn-sec" type="button" [disabled]="guardandoProveedor()" (click)="proveedorVisible.set(false)">Cancelar</button><button class="btn-principal" type="submit" [disabled]="guardandoProveedor()">{{ guardandoProveedor() ? 'Guardando...' : 'Registrar proveedor' }}</button></div>
        </form>
      </section></div>
    }

    @if (nuevoVisible()) {
      <div class="fondo-modal">
        <section class="modal insumo-modal" role="dialog" aria-modal="true" aria-labelledby="titulo-nuevo-insumo">
          <div class="modal-top">
            <div><span class="eyebrow">ALMACÉN</span><h2 id="titulo-nuevo-insumo">Agregar insumo</h2><p>Registra una nueva materia prima.</p></div>
            <button type="button" class="cerrar" (click)="cerrarNuevo()" [disabled]="guardandoNuevo()" aria-label="Cerrar">×</button>
          </div>
          <form class="insumo-form" (ngSubmit)="guardarNuevo()">
            <label>Nombre del insumo
              <input name="nuevoNombre" type="text" maxlength="150" [(ngModel)]="nuevoNombre" placeholder="Ej. Queso mozzarella" required />
            </label>
            <label>Unidad de medida
              <select name="nuevoUnidad" [(ngModel)]="nuevoUnidad" required>
                <option [ngValue]="null">Selecciona una unidad</option>
                @for (unidad of unidades(); track unidad.id_unidad) {
                  <option [ngValue]="unidad.id_unidad">{{ unidad.nombre }} ({{ unidad.abreviatura }})</option>
                }
              </select>
            </label>
            <fieldset class="proveedores-campo">
              <legend>Proveedores que surten este insumo</legend>
              <div class="proveedores-lista">
                @for (proveedor of proveedoresActivos(); track proveedor.id_proveedor) {
                  <label class="proveedor-item"><input type="checkbox" [checked]="nuevoProveedores.includes(proveedor.id_proveedor)" (change)="alternarProveedor('nuevo', proveedor.id_proveedor)" /><span>{{ proveedor.nombre }}</span></label>
                } @empty { <p>Aún no hay proveedores registrados. Usa «+ Proveedor» para añadir uno.</p> }
              </div>
            </fieldset>
            <label>Existencia mínima
              <input name="nuevoMinimo" type="number" min="0" max="999999999.999" step="0.001" [(ngModel)]="nuevoMinimo" required />
            </label>
            <label>Costo por unidad (MXN)
              <input name="nuevoCosto" type="number" min="0" max="9999999999.99" step="0.01" [(ngModel)]="nuevoCosto" required />
            </label>
            <div class="stock-info">El insumo se crea con existencia inicial de 0. Para agregar cantidades, utiliza después la acción «Movimiento».</div>
            @if (errorNuevo()) { <p class="alerta error" role="alert">{{ errorNuevo() }}</p> }
            <div class="botones">
              <button type="button" class="btn-sec" (click)="cerrarNuevo()" [disabled]="guardandoNuevo()">Cancelar</button>
              <button type="submit" class="btn-principal" [disabled]="guardandoNuevo()">{{ guardandoNuevo() ? 'Guardando...' : 'Registrar insumo' }}</button>
            </div>
          </form>
        </section>
      </div>
    }

    @if (editando(); as ingrediente) {
      <div class="fondo-modal">
        <section class="modal insumo-modal" role="dialog" aria-modal="true" aria-labelledby="titulo-editar-insumo">
          <div class="modal-top">
            <div><span class="eyebrow">ALMACÉN</span><h2 id="titulo-editar-insumo">Editar insumo</h2><p>{{ ingrediente.nombre }}</p></div>
            <button type="button" class="cerrar" (click)="cerrarEdicion()" [disabled]="guardandoEdicion()" aria-label="Cerrar">×</button>
          </div>
          <form class="insumo-form" (ngSubmit)="guardarEdicion()">
            <label>Nombre del insumo
              <input name="editNombre" [(ngModel)]="editNombre" maxlength="150" required />
            </label>
            <label>Unidad de medida
              <input [value]="etiquetaUnidad(ingrediente.id_unidad)" disabled />
            </label>
            <fieldset class="proveedores-campo">
              <legend>Proveedores que surten este insumo</legend>
              <div class="proveedores-lista">
                @for (proveedor of proveedoresActivos(); track proveedor.id_proveedor) {
                  <label class="proveedor-item"><input type="checkbox" [checked]="editProveedores.includes(proveedor.id_proveedor)" (change)="alternarProveedor('editar', proveedor.id_proveedor)" /><span>{{ proveedor.nombre }}</span></label>
                } @empty { <p>Aún no hay proveedores registrados.</p> }
              </div>
            </fieldset>
            <label>Existencia mínima
              <input name="editMinimo" type="number" min="0" max="999999999.999" step="0.001" [(ngModel)]="editMinimo" required />
            </label>
            <label>Costo por unidad (MXN)
              <input name="editCosto" type="number" min="0" max="9999999999.99" step="0.01" [(ngModel)]="editCosto" required />
            </label>
            <label>Estado
              <select name="editActivo" [(ngModel)]="editActivo">
                <option [ngValue]="true">Activo</option>
                <option [ngValue]="false">Inactivo</option>
              </select>
            </label>
            <div class="stock-info">El stock actual no se edita aquí. Utiliza Movimiento para conservar la trazabilidad. La unidad de medida se mantiene para no alterar las recetas.</div>
            @if (errorEdicion()) { <p class="alerta error" role="alert">{{ errorEdicion() }}</p> }
            <div class="botones">
              <button type="button" class="btn-sec" [disabled]="guardandoEdicion()" (click)="cerrarEdicion()">Cancelar</button>
              <button type="submit" class="btn-principal" [disabled]="guardandoEdicion()">{{ guardandoEdicion() ? 'Guardando...' : 'Guardar cambios' }}</button>
            </div>
          </form>
        </section>
      </div>
    }

    @if (seleccionado(); as ingrediente) {
      <div class="fondo-modal">
        <section class="modal" role="dialog" aria-modal="true" aria-labelledby="titulo-movimiento">
          <div class="modal-top"><div><span class="eyebrow">ALMACÉN</span><h2 id="titulo-movimiento">Registrar movimiento</h2><p>{{ ingrediente.nombre }}</p></div><button class="cerrar" type="button" (click)="cerrar()" [disabled]="guardando()">×</button></div>
          <div class="stock-info">Existencia actual: <strong>{{ numero(ingrediente.stock_actual) }}</strong></div>
          <form (ngSubmit)="guardarMovimiento()">
            <label>Tipo de movimiento
              <select name="tipo" [(ngModel)]="tipo">
                <option value="entrada">Entrada (sumar existencias)</option>
                <option value="salida">Salida (restar existencias)</option>
                <option value="ajuste">Ajuste (establecer stock final)</option>
              </select>
            </label>
            <label>{{ tipo === 'ajuste' ? 'Nuevo stock total' : 'Cantidad a mover' }}
              <input name="cantidad" type="number" min="0" step="0.001" [(ngModel)]="cantidad" required />
            </label>
            <label>Motivo (opcional)
              <textarea name="motivo" rows="3" maxlength="250" [(ngModel)]="motivo" placeholder="Ej. Recepción de insumos, merma, conteo físico"></textarea>
            </label>
            @if (errorModal()) { <p class="alerta error" role="alert">{{ errorModal() }}</p> }
            <div class="botones"><button type="button" class="btn-sec" (click)="cerrar()" [disabled]="guardando()">Cancelar</button><button type="submit" class="btn-principal" [disabled]="guardando()">{{ guardando() ? 'Guardando...' : 'Guardar' }}</button></div>
          </form>
        </section>
      </div>
    }
  `,
  styles: [`
    .proveedores-campo { border: 1px solid #ead8c6; border-radius: 12px; padding: 12px; margin: 12px 0; }
    .proveedores-campo legend { color: #4b145b; font-weight: 800; padding: 0 6px; }
    .proveedor-item { display: flex; align-items: center; gap: 8px; padding: 6px 0; }
    .proveedor-item input { width: auto; flex: none; }

    .insumo-modal { width: min(640px, 100%); max-width: 640px; max-height: calc(100dvh - 32px); overflow-y: auto; overscroll-behavior: contain; padding: 22px; }
    .insumo-modal .modal-top { margin-bottom: 12px; }
    .insumo-modal .insumo-form { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 16px; }
    .insumo-modal .insumo-form > label:first-child,
    .insumo-modal .insumo-form > .proveedores-campo,
    .insumo-modal .insumo-form > .stock-info,
    .insumo-modal .insumo-form > .alerta,
    .insumo-modal .insumo-form > .botones { grid-column: 1 / -1; }
    .insumo-modal .proveedores-campo { min-width: 0; margin: 0; padding: 10px 12px; }
    .insumo-modal .proveedores-lista { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 8px; max-height: 136px; overflow-y: auto; padding: 3px; }
    .insumo-modal .proveedores-lista p { grid-column: 1 / -1; }
    .insumo-modal .proveedor-item { display: flex; flex-direction: row; align-items: center; gap: 9px; min-width: 0; padding: 7px 9px; border-radius: 9px; background: #fff8f1; font-weight: 600; cursor: pointer; }
    .insumo-modal .proveedor-item:hover { background: #faebf8; }
    .insumo-modal .proveedor-item input[type="checkbox"] { width: 17px; height: 17px; min-width: 17px; flex: 0 0 17px; margin: 0; accent-color: #4b145b; padding: 0; }
    .insumo-modal .proveedor-item span { min-width: 0; overflow-wrap: anywhere; }
    .insumo-modal .insumo-form > .stock-info { margin: 0; font-size: 13px; }
    .insumo-modal .insumo-form > .botones { justify-content: flex-end; }
    @media (max-width: 560px) {
      .fondo-modal { padding: 10px; }
      .insumo-modal { max-height: calc(100dvh - 20px); padding: 16px; border-radius: 14px; }
      .insumo-modal .insumo-form { grid-template-columns: minmax(0, 1fr); gap: 12px; }
      .insumo-modal .proveedores-lista { grid-template-columns: minmax(0, 1fr); max-height: 120px; }
      .insumo-modal .insumo-form > .botones button { flex: 1; }
    }

    .tabs-inventario{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 20px}.tabs-inventario button{border:1px solid #e5d5db;border-radius:11px;padding:11px 16px;background:white;color:#4b145b;cursor:pointer;font-weight:700}.tabs-inventario button.activo{background:#4b145b;color:white}.acciones-cabecera{display:flex;gap:10px;flex-wrap:wrap}.acciones-cabecera button{min-height:42px}:host{display:block;width:100%;min-width:0;color:#352334}*{box-sizing:border-box}.inventario{max-width:1400px;margin:auto}.cabecera,.panel-top,.modal-top{display:flex;justify-content:space-between;align-items:center;gap:18px;flex-wrap:wrap}.cabecera{margin-bottom:24px}.eyebrow{color:#e84f18;font-size:12px;letter-spacing:1.5px;font-weight:800}h1{font-size:clamp(26px,3vw,36px);margin:9px 0}h2{font-size:22px;margin:0 0 6px}p{margin:0;color:#786d71}.indicadores{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-bottom:22px}.indicadores article,.panel{background:white;border:1px solid #ecdfd5;border-radius:16px;box-shadow:0 6px 18px #361b3a08}.indicadores article{padding:21px;display:flex;flex-direction:column;gap:8px}.indicadores span{color:#75667a;font-size:13px}.indicadores strong{font-size:27px;color:#4b145b}.panel{padding:22px;margin-bottom:23px;min-width:0}.panel-top{margin-bottom:18px}.panel-top input{max-width:320px;width:100%}.tabla-scroll{overflow:auto}table{width:100%;border-collapse:collapse;text-align:left;font-size:14px}th,td{padding:13px 12px;border-bottom:1px solid #f0e8df;white-space:nowrap}th{background:#fff8e7;color:#65476b}td small{display:block;color:#9b8c9b;margin-top:3px}td:last-child{white-space:normal}.estado{padding:6px 9px;border-radius:20px;background:#e8f7e9;color:#277947;font-size:12px;font-weight:700}.estado.bajo{background:#fff0d9;color:#ad6b12}.estado.inactivo{background:#ededed;color:#777}.btn-principal,.btn-sec{border:0;border-radius:10px;padding:10px 15px;cursor:pointer;font-weight:700}.btn-principal{color:white;background:#4b145b}.btn-sec{color:#4b145b;background:#f7e9fd}.btn-principal:disabled,.btn-sec:disabled{opacity:.55;cursor:not-allowed}.vacio{text-align:center;padding:25px;color:#88788b}.alerta{padding:12px 15px;border-radius:10px;margin:10px 0}.alerta.error{color:#982b2b;background:#fff0f0}.alerta.exito{color:#237443;background:#e8f6ed}.fondo-modal{position:fixed;inset:0;background:#1c1027a8;z-index:1200;display:flex;justify-content:center;align-items:center;padding:18px;overflow:auto}.modal{background:white;max-width:520px;width:100%;padding:26px;border-radius:18px;box-shadow:0 22px 80px #0003}.modal-top{margin-bottom:18px}.cerrar{font-size:30px;border:0;background:none;cursor:pointer}.stock-info{background:#fff7e0;padding:13px;border-radius:9px;margin-bottom:18px}.modal form{display:flex;flex-direction:column;gap:15px}.modal label{font-weight:700;font-size:14px;display:flex;flex-direction:column;gap:7px}.modal input,.modal select,.modal textarea,.panel input{border:1px solid #dacecf;border-radius:9px;padding:11px 13px;font:inherit;width:100%;color:#352334;background:white}.botones{display:flex;justify-content:flex-start;align-items:center;gap:10px;margin-top:0;flex-wrap:wrap}.modal .botones{justify-content:flex-end;margin-top:10px}.tabla-scroll td:last-child .btn-principal,.tabla-scroll td:last-child .btn-sec{white-space:nowrap;flex-shrink:0}@media(max-width:900px){.indicadores{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:500px){.indicadores{grid-template-columns:1fr 1fr;gap:8px}.indicadores article{padding:12px}.indicadores strong{font-size:20px}.panel{padding:13px}.cabecera{align-items:start}}
  `]
})
export class InventarioPage implements OnInit, OnDestroy {
  private readonly API = `${API_URL}/inventario`;
  private readonly API_INGREDIENTES = `${API_URL}/ingredientes`;
  private readonly API_UNIDADES = `${API_URL}/unidades`;
  private intervalo?: ReturnType<typeof setInterval>;
  private cargandoDatos = false;

  readonly pestana = signal<'ingredientes' | 'bebidas'>('ingredientes');
  readonly bebidas = signal<Bebida[]>([]);
  readonly movimientosBebidas = signal<MovimientoBebida[]>([]);
  readonly bebidaMovimiento = signal<Bebida | null>(null);
  readonly bebidaEditando = signal<Bebida | null>(null);
  readonly guardandoBebida = signal(false);
  readonly errorBebida = signal('');
  tipoBebida: TipoMovimiento = 'entrada';
  cantidadBebida: number | null = null;
  motivoBebida = '';
  minimoBebida: number | null = 0;
  costoBebida: number | null = 0;
  readonly bebidasBajas = computed(() => this.bebidas().filter(b => b.stock_actual <= b.stock_minimo));
  readonly bebidasAgotadas = computed(() => this.bebidas().filter(b => b.stock_actual === 0));
  readonly valorBebidas = computed(() => this.bebidas().reduce((s,b) => s + b.stock_actual * b.costo_unitario, 0));
  readonly ingredientes = signal<Ingrediente[]>([]);
  readonly unidades = signal<UnidadMedida[]>([]);
  readonly nuevoVisible = signal(false);
  readonly guardandoNuevo = signal(false);
  readonly errorNuevo = signal('');
  nuevoNombre = '';
  nuevoUnidad: number | null = null;
  nuevoMinimo: number | null = 0;
  nuevoCosto: number | null = 0;
  readonly movimientos = signal<Movimiento[]>([]);
  readonly cargando = signal(true);
  readonly guardando = signal(false);
  readonly error = signal('');
  readonly errorModal = signal('');
  readonly mensaje = signal('');
  readonly busqueda = signal('');
  readonly seleccionado = signal<Ingrediente | null>(null);
  readonly editando = signal<Ingrediente | null>(null);
  readonly guardandoEdicion = signal(false);
  readonly errorEdicion = signal('');
  editNombre = '';
  editMinimo: number | null = 0;
  editCosto: number | null = 0;
  editActivo = true;

  tipo: TipoMovimiento = 'entrada';
  cantidad: number | null = null;
  motivo = '';

  readonly activos = computed(() => this.ingredientes().filter(x => x.activo));
  readonly bajos = computed(() => this.activos().filter(x => x.stock_actual <= x.stock_minimo));
  readonly agotados = computed(() => this.activos().filter(x => x.stock_actual === 0));
  readonly filtrados = computed(() => this.ingredientes().filter(x => x.nombre.toLowerCase().includes(this.busqueda().toLowerCase().trim())));
  readonly proveedores = signal<Proveedor[]>([]);
  readonly proveedoresActivos = computed(() => this.proveedores().filter(p => p.estado === 'activo'));
  readonly proveedorVisible = signal(false);
  readonly guardandoProveedor = signal(false);
  readonly errorProveedor = signal('');
  proveedorNombre = '';
  proveedorContacto = '';
  proveedorTelefono = '';
  nuevoProveedores: number[] = [];
  editProveedores: number[] = [];

  nombresProveedores(ingrediente: Ingrediente): string {
    return ingrediente.proveedores?.map(p => p.nombre).join(', ') || 'Sin proveedor asignado';
  }

  abrirProveedor(): void {
    this.proveedorNombre = '';
    this.proveedorContacto = '';
    this.proveedorTelefono = '';
    this.errorProveedor.set('');
    this.proveedorVisible.set(true);
  }

  async cargarProveedores(): Promise<void> {
    try {
      const respuesta = await fetch(`${API_URL}/proveedores`, { credentials: 'include' });
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.error || 'Error al consultar proveedores.');
      this.proveedores.set(datos as Proveedor[]);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Error al cargar proveedores.');
    }
  }

  async guardarProveedor(): Promise<void> {
    if (this.guardandoProveedor()) return;
    this.guardandoProveedor.set(true);
    this.errorProveedor.set('');
    try {
      const respuesta = await fetch(`${API_URL}/proveedores`, {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre: this.proveedorNombre, contacto: this.proveedorContacto, telefono: this.proveedorTelefono })
      });
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.error || 'No se pudo registrar el proveedor.');
      this.proveedorVisible.set(false);
      await this.cargarProveedores();
      this.mensaje.set('Proveedor registrado. Ya puedes asociarlo a tus insumos.');
    } catch (error) {
      this.errorProveedor.set(error instanceof Error ? error.message : 'No se pudo registrar el proveedor.');
    } finally {
      this.guardandoProveedor.set(false);
    }
  }

  alternarProveedor(tipo: 'nuevo' | 'editar', id: number): void {
    const lista = tipo === 'nuevo' ? this.nuevoProveedores : this.editProveedores;
    const actualizado = lista.includes(id) ? lista.filter(x => x !== id) : [...lista, id];
    if (tipo === 'nuevo') this.nuevoProveedores = actualizado;
    else this.editProveedores = actualizado;
  }

  async guardarProveedores(id: number, proveedores: number[]): Promise<void> {
    const respuesta = await fetch(`${API_URL}/inventario/${id}/proveedores`, {
      method: 'PUT', credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ proveedores })
    });
    const datos = await respuesta.json();
    if (!respuesta.ok) throw new Error(datos.error || 'No se pudieron guardar los proveedores.');
  }

  readonly valorInventario = computed(() => this.activos().reduce((s, x) => s + x.stock_actual * x.costo_unitario, 0));

  ngOnInit(): void {
    void this.cargar();
    void this.cargarUnidades();
    void this.cargarProveedores();
    this.intervalo = setInterval(() => {
      if (this.pestana() === 'bebidas') {
        if (!this.bebidaMovimiento() && !this.bebidaEditando() && !this.guardandoBebida()) void this.cargarBebidas();
        return;
      }
      if (!this.seleccionado() && !this.nuevoVisible() && !this.editando() && !this.guardando() && !this.guardandoNuevo()) void this.cargar();
    }, 15000);
  }

  ngOnDestroy(): void {
    if (this.intervalo) clearInterval(this.intervalo);
  }

  async cargar(): Promise<void> {
    if (this.cargandoDatos) return;
    this.cargandoDatos = true;
    this.error.set('');
    try {
      const [respuestaInventario, respuestaMovimientos] = await Promise.all([
        fetch(this.API),
        fetch(`${this.API}/movimientos?limite=50`)
      ]);
      if (!respuestaInventario.ok || !respuestaMovimientos.ok) throw new Error('No se pudo consultar inventario en Flask.');
      const inventario: unknown = await respuestaInventario.json();
      const movimientos: unknown = await respuestaMovimientos.json();
      if (!Array.isArray(inventario) || !Array.isArray(movimientos)) throw new Error('Respuesta inválida del servidor.');
      this.ingredientes.set(inventario as Ingrediente[]);
      this.movimientos.set(movimientos as Movimiento[]);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'No se pudo consultar el inventario.');
    } finally {
      this.cargando.set(false);
      this.cargandoDatos = false;
    }
  }

  async cargarUnidades(): Promise<void> {
    try {
      const respuesta = await fetch(this.API_UNIDADES);
      if (!respuesta.ok) throw new Error('No se pudieron consultar las unidades.');
      const datos: unknown = await respuesta.json();
      if (!Array.isArray(datos)) throw new Error('Respuesta inválida de unidades.');
      this.unidades.set(datos as UnidadMedida[]);
    } catch (error) {
      this.errorNuevo.set(error instanceof Error ? error.message : 'No se pudieron cargar las unidades.');
    }
  }

  abrirNuevo(): void {
    this.nuevoNombre = '';
    this.nuevoUnidad = null;
    this.nuevoMinimo = 0;
    this.nuevoCosto = 0;
    this.nuevoProveedores = [];
    this.errorNuevo.set('');
    this.mensaje.set('');
    this.nuevoVisible.set(true);
    void this.cargarUnidades();
  }

  cerrarNuevo(): void {
    if (!this.guardandoNuevo()) this.nuevoVisible.set(false);
  }

  async guardarNuevo(): Promise<void> {
    if (this.guardandoNuevo()) return;
    const nombre = this.nuevoNombre.trim();
    if (!nombre || nombre.length > 150 || this.nuevoUnidad === null || !this.unidades().some(x => x.id_unidad === this.nuevoUnidad)) {
      this.errorNuevo.set('Escribe un nombre y selecciona una unidad válida.');
      return;
    }
    const minimo = this.nuevoMinimo;
    const costo = this.nuevoCosto;
    if (minimo === null || costo === null || !Number.isFinite(minimo) || !Number.isFinite(costo) || minimo < 0 || costo < 0 || minimo > 999999999.999 || costo > 9999999999.99 || Math.abs(minimo * 1000 - Math.round(minimo * 1000)) > 0.00001 || Math.abs(costo * 100 - Math.round(costo * 100)) > 0.00001) {
      this.errorNuevo.set('Verifica el stock mínimo (máximo 3 decimales) y el costo (máximo 2 decimales).');
      return;
    }
    this.guardandoNuevo.set(true);
    this.errorNuevo.set('');
    try {
      const respuesta = await fetch(this.API_INGREDIENTES, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ nombre, id_unidad: this.nuevoUnidad, stock_minimo: minimo, costo_unitario: costo })
      });
      const resultado = await respuesta.json();
      if (!respuesta.ok) throw new Error(resultado.error || 'No se pudo registrar el insumo.');
      const idNuevo = Number(resultado.id_ingrediente);
      try {
        await this.guardarProveedores(idNuevo, this.nuevoProveedores);
      } catch (error) {
        this.errorNuevo.set('El insumo se creó, pero no se pudieron guardar sus proveedores. Ábrelo en Editar para completar la asignación.');
        return;
      }
      this.nuevoVisible.set(false);
      await this.cargar();
      this.mensaje.set(`Insumo «${nombre}» registrado. Puedes agregar existencias desde Movimiento.`);
    } catch (error) {
      this.errorNuevo.set(error instanceof Error ? error.message : 'No se pudo registrar el insumo.');
    } finally {
      this.guardandoNuevo.set(false);
    }
  }

  etiquetaUnidad(id: number): string {
    const unidad = this.unidades().find(x => x.id_unidad === id);
    return unidad ? `${unidad.nombre} (${unidad.abreviatura})` : `Unidad #${id}`;
  }

  abreviaturaUnidad(id: number): string {
    return this.unidades().find(x => x.id_unidad === id)?.abreviatura ?? '';
  }

  abrirEdicion(item: Ingrediente): void {
    this.editando.set(item);
    this.editNombre = item.nombre;
    this.editMinimo = item.stock_minimo;
    this.editCosto = item.costo_unitario;
    this.editActivo = item.activo;
    this.editProveedores = item.proveedores?.map(p => p.id_proveedor) || [];
    this.errorEdicion.set('');
    this.mensaje.set('');
  }

  cerrarEdicion(): void {
    if (!this.guardandoEdicion()) this.editando.set(null);
  }

  async guardarEdicion(): Promise<void> {
    const ingrediente = this.editando();
    if (!ingrediente || this.guardandoEdicion()) return;
    const nombre = this.editNombre.trim();
    const minimo = this.editMinimo;
    const costo = this.editCosto;
    const valido = (n: number | null, precision: number, maximo: number): n is number =>
      n !== null && Number.isFinite(n) && n >= 0 && n <= maximo &&
      Math.abs(n * precision - Math.round(n * precision)) < 0.00001;
    if (!nombre || nombre.length > 150 || !valido(minimo, 1000, 999999999.999) || !valido(costo, 100, 9999999999.99)) {
      this.errorEdicion.set('Verifica nombre, mínimo (3 decimales) y costo (2 decimales).');
      return;
    }
    this.guardandoEdicion.set(true);
    this.errorEdicion.set('');
    try {
      const respuesta = await fetch(`${this.API}/${ingrediente.id_ingrediente}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, stock_minimo: minimo, costo_unitario: costo, activo: this.editActivo })
      });
      const resultado = await respuesta.json();
      if (!respuesta.ok) throw new Error(resultado.error || 'No se pudo actualizar el insumo.');
      try {
        await this.guardarProveedores(ingrediente.id_ingrediente, this.editProveedores);
      } catch (error) {
        this.errorEdicion.set('Se guardaron los datos del insumo, pero no sus proveedores. Intenta guardar de nuevo.');
        return;
      }
      this.editando.set(null);
      await this.cargar();
      this.mensaje.set(`Insumo «${nombre}» actualizado correctamente.`);
    } catch (error) {
      this.errorEdicion.set(error instanceof Error ? error.message : 'No se pudo actualizar el insumo.');
    } finally {
      this.guardandoEdicion.set(false);
    }
  }

  abrir(item: Ingrediente): void {
    this.seleccionado.set(item);
    this.tipo = 'entrada';
    this.cantidad = null;
    this.motivo = '';
    this.errorModal.set('');
    this.mensaje.set('');
  }

  cerrar(): void {
    if (!this.guardando()) this.seleccionado.set(null);
  }

  async guardarMovimiento(): Promise<void> {
    const ingrediente = this.seleccionado();
    if (!ingrediente || this.guardando()) return;
    if (this.cantidad === null || !Number.isFinite(this.cantidad) || this.cantidad < 0 || (this.tipo !== 'ajuste' && this.cantidad === 0) || Math.round(this.cantidad * 1000) !== this.cantidad * 1000) {
      this.errorModal.set('Ingresa una cantidad válida con máximo tres decimales.');
      return;
    }
    this.guardando.set(true);
    this.errorModal.set('');
    try {
      const respuesta = await fetch(`${this.API}/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_ingrediente: ingrediente.id_ingrediente, tipo: this.tipo, cantidad: this.cantidad, motivo: this.motivo })
      });
      const resultado = await respuesta.json();
      if (!respuesta.ok) throw new Error(resultado.error || 'No se pudo guardar el movimiento.');
      this.seleccionado.set(null);
      this.mensaje.set(`Movimiento de ${ingrediente.nombre} registrado correctamente.`);
      await this.cargar();
    } catch (error) {
      this.errorModal.set(error instanceof Error ? error.message : 'Error al guardar el movimiento.');
    } finally {
      this.guardando.set(false);
    }
  }


  cambiarPestana(valor: 'ingredientes' | 'bebidas'): void {
    this.pestana.set(valor);
    void this.actualizarPanel();
  }

  async actualizarPanel(): Promise<void> {
    if (this.pestana() === 'bebidas') await this.cargarBebidas();
    else await this.cargar();
  }

  async cargarBebidas(): Promise<void> {
    this.error.set('');
    try {
      const [a, b] = await Promise.all([
        fetch(`${this.API}/terminados`, { credentials: 'include' }),
        fetch(`${this.API}/terminados/movimientos`, { credentials: 'include' })
      ]);
      const inventario = await a.json();
      const movimientos = await b.json();
      if (!a.ok || !b.ok) throw new Error(inventario.error || movimientos.error || 'No se pudo consultar las bebidas');
      this.bebidas.set(inventario as Bebida[]);
      this.movimientosBebidas.set(movimientos as MovimientoBebida[]);
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'Error al consultar bebidas');
    }
  }

  abrirMovimientoBebida(b: Bebida): void {
    this.bebidaMovimiento.set(b);
    this.tipoBebida = 'entrada';
    this.cantidadBebida = null;
    this.motivoBebida = '';
    this.errorBebida.set('');
  }

  abrirEdicionBebida(b: Bebida): void {
    this.bebidaEditando.set(b);
    this.minimoBebida = b.stock_minimo;
    this.costoBebida = b.costo_unitario;
    this.errorBebida.set('');
  }

  async guardarMovimientoBebida(): Promise<void> {
    const b = this.bebidaMovimiento();
    const n = this.cantidadBebida;
    if (!b || this.guardandoBebida()) return;
    if (n === null || !Number.isSafeInteger(n) || n < 0 || (this.tipoBebida !== 'ajuste' && n === 0)) {
      this.errorBebida.set('Ingresa una cantidad válida en piezas enteras');
      return;
    }
    this.guardandoBebida.set(true);
    this.errorBebida.set('');
    try {
      const res = await fetch(`${this.API}/terminados/movimientos`, {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_producto: b.id_producto, tipo: this.tipoBebida, cantidad: n, motivo: this.motivoBebida })
      });
      const datos = await res.json();
      if (!res.ok) throw new Error(datos.error || 'No se pudo guardar el movimiento');
      this.bebidaMovimiento.set(null);
      await this.cargarBebidas();
      this.mensaje.set('Movimiento de bebida registrado correctamente.');
    } catch (e) {
      this.errorBebida.set(e instanceof Error ? e.message : 'Error al guardar');
    } finally {
      this.guardandoBebida.set(false);
    }
  }

  async guardarEdicionBebida(): Promise<void> {
    const b = this.bebidaEditando();
    const min = this.minimoBebida;
    const costo = this.costoBebida;
    if (!b || this.guardandoBebida()) return;
    if (min === null || !Number.isSafeInteger(min) || min < 0 || costo === null || !Number.isFinite(costo) || costo < 0 || Math.abs(costo * 100 - Math.round(costo * 100)) > 0.00001) {
      this.errorBebida.set('Revisa mínimo (piezas enteras) y costo (hasta 2 decimales)');
      return;
    }
    this.guardandoBebida.set(true);
    this.errorBebida.set('');
    try {
      const res = await fetch(`${this.API}/terminados/${b.id_producto}`, {
        method: 'PATCH', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock_minimo: min, costo_unitario: costo })
      });
      const datos = await res.json();
      if (!res.ok) throw new Error(datos.error || 'No se pudo editar la bebida');
      this.bebidaEditando.set(null);
      await this.cargarBebidas();
      this.mensaje.set('Información de bebida actualizada.');
    } catch (e) {
      this.errorBebida.set(e instanceof Error ? e.message : 'Error al guardar');
    } finally {
      this.guardandoBebida.set(false);
    }
  }

  moneda(valor: number): string {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(valor);
  }

  numero(valor: number): string {
    return new Intl.NumberFormat('es-MX', { maximumFractionDigits: 3 }).format(valor);
  }

  fecha(valor: string): string {
    return new Date(valor).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' });
  }

  etiquetaTipo(tipo: TipoMovimiento): string {
    return ({ entrada: 'Entrada', salida: 'Salida', ajuste: 'Ajuste' })[tipo];
  }
}
