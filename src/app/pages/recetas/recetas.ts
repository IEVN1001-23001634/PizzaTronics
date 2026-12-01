import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { inject } from '@angular/core';
import { Auth } from '../../core/services/auth';
import { API_URL } from '../../core/api';

type Unidad = { id_unidad: number; nombre: string; abreviatura: string };
type Ingrediente = { id_ingrediente: number; nombre: string; id_unidad: number; unidad: string; stock_actual: number; stock_minimo: number; costo_unitario: number; activo: boolean };
type Producto = { id_producto: number; nombre: string; disponibilidad: boolean; imagen?: string };
type ItemReceta = { id_ingrediente: number; cantidad: number };
type RecetaAPI = { id_ingrediente: number; cantidad: number };
type RecetaResumen = { id_producto: number; nombre: string; categoria: string; total_ingredientes: number };

@Component({
  selector: 'app-recetas',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="recetas-page">
      <header class="heading">
        <div>
          <span class="eyebrow">PIZZATRONICS / COCINA</span>
          <h1>Recetario de cocina</h1>
        </div>
        <button type="button" class="secondary refresh" (click)="cargar()" [disabled]="cargando()">{{ cargando() ? 'Actualizando...' : '↻ Actualizar' }}</button>
      </header>

      @if (error()) { <div class="message error" role="alert">{{ error() }}</div> }
      @if (mensaje()) { <div class="message success" role="status">{{ mensaje() }}</div> }

      <div class="stats">
        <div class="stat"><span>Productos de cocina</span><strong>{{ catalogo().length }}</strong><small>Sin bebidas ni productos de proveedor</small></div>
        <div class="stat"><span>Recetas registradas</span><strong>{{ totalConReceta() }}</strong><small>Preparaciones listas para consultar</small></div>
        <div class="stat"><span>Pendientes de receta</span><strong>{{ totalSinReceta() }}</strong><small>Productos que requieren ingredientes</small></div>
      </div>

      <section class="panel catalogo">
        <div class="section-heading">
          <div><h2>Recetas del menú</h2><p>Selecciona una preparación para ver o editar sus ingredientes.</p></div>
          <span class="counter">{{ recetasFiltradas().length }} resultados</span>
        </div>
        <div class="filters">
          <label class="filter-search"><span>Buscar por nombre</span><input type="search" aria-label="Buscar recetas" placeholder="Ej. Pizza pepperoni" [ngModel]="busquedaReceta()" (ngModelChange)="busquedaReceta.set($event)" /></label>
          <label><span>Categoría</span>
            <select [ngModel]="categoriaFiltro()" (ngModelChange)="categoriaFiltro.set($event)">
              <option value="todas">Todas las categorías</option>
              @for (categoria of categoriasRecetas(); track categoria) { <option [value]="categoria">{{ categoria }}</option> }
            </select>
          </label>
          <label><span>Estado</span>
            <select [ngModel]="estadoFiltro()" (ngModelChange)="estadoFiltro.set($event)">
              <option value="todas">Todas las recetas</option>
              <option value="con">Con receta</option>
              <option value="sin">Sin receta</option>
            </select>
          </label>
        </div>
        @if (cargando() && !catalogo().length) { <div class="empty-state">Cargando recetas...</div> }
        <div class="receta-grid">
          @for (item of recetasFiltradas(); track item.id_producto) {
            <article class="receta-card" [class.selected]="productoId() === item.id_producto">
              <div class="card-top">
                <div class="recipe-symbol">
                  <span class="recipe-fallback" aria-hidden="true">{{ simboloCategoria(item.categoria) }}</span>
                  @if (imagenProducto(item.id_producto); as imagen) {
                    <img [src]="imagen" [alt]="item.nombre" loading="lazy" decoding="async" (error)="ocultarImagen($event)" />
                  }
                </div>
                <span class="status" [class.pending]="!item.total_ingredientes">{{ item.total_ingredientes ? 'Con receta' : 'Pendiente' }}</span>
              </div>
              <div class="card-body">
                <span class="category-label">{{ item.categoria }}</span>
                <h3>{{ item.nombre }}</h3>
                <p>{{ item.total_ingredientes ? item.total_ingredientes + (item.total_ingredientes === 1 ? ' ingrediente registrado' : ' ingredientes registrados') : 'Aún no tiene ingredientes asignados' }}</p>
              </div>
              <div class="card-actions">
                <button type="button" class="primary" (click)="abrirEditor(item.id_producto)">{{ puedeEditarRecetas() ? (item.total_ingredientes ? 'Ver / modificar' : '+ Crear receta') : 'Ver receta' }}</button>
                @if (item.total_ingredientes && puedeEditarRecetas()) {
                  <button type="button" class="remove" (click)="solicitarEliminar(item)" [disabled]="guardando()" [attr.aria-label]="'Eliminar receta de ' + item.nombre">Eliminar</button>
                }
              </div>
            </article>
          } @empty {
            @if (!cargando()) { <div class="empty-state">No encontramos recetas con esos filtros. Prueba otro nombre o categoría.</div> }
          }
        </div>
      </section>

      @if (editorAbierto()) {
        <div class="editor-backdrop" (click)="cerrarEditor()" aria-hidden="true"></div>
      }

      <div class="columns" [class.solo-recetas]="!puedeAdministrarInsumos()">
        <article class="panel editor" [class.editor-modal]="editorAbierto()" id="editor-receta" [attr.role]="editorAbierto() ? 'dialog' : null" [attr.aria-modal]="editorAbierto() ? 'true' : null" [attr.aria-label]="editorAbierto() ? 'Detalle y edición de receta' : null">
          @if (editorAbierto()) {
            <div class="editor-modal-toolbar">
              <span>RECETARIO PIZZATRONICS</span>
              <button type="button" class="editor-close" (click)="cerrarEditor()" aria-label="Cerrar editor de receta">✕ Cerrar</button>
            </div>
          }
          @if (editorAbierto() && error()) { <div class="message error" role="alert">{{ error() }}</div> }
          @if (editorAbierto() && mensaje()) { <div class="message success" role="status">{{ mensaje() }}</div> }
          <div class="section-heading">
            <div><h2>{{ productoId() ? 'Detalle y edición' : 'Selecciona una receta' }}</h2><p>Las cantidades representan la preparación de una unidad de producto.</p></div>
          </div>
          <label>Producto de cocina
            <select name="producto" [ngModel]="productoId()" (ngModelChange)="seleccionarProducto(+$event)">
              <option [ngValue]="0">Elige un producto...</option>
              @for (p of catalogo(); track p.id_producto) { <option [ngValue]="p.id_producto">{{ p.nombre }}</option> }
            </select>
          </label>
          @if (productoId()) {
            <section class="recipe-photo-section">
              <h3>Imagen de referencia de la receta</h3>
              <p>Selecciona una fotografía desde tu equipo. Es independiente de la imagen del menú público.</p>
              @if (imagenReferencia(); as foto) {
                <img class="recipe-photo-preview" [src]="foto" alt="Fotografía de referencia de la preparación" />
              } @else if (imagenProducto(productoId()); as fotoMenu) {
                <img class="recipe-photo-preview" [src]="fotoMenu" alt="Fotografía del producto en el menú" />
                <p class="recipe-photo-hint">Fotografía del menú. Puedes agregar una propia para la receta.</p>
              }
              @if (puedeEditarRecetas()) {
                <label>Seleccionar imagen JPG, PNG o WebP
                  <input type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" (change)="seleccionarFoto($event)" [disabled]="subiendoFoto()" />
                </label>
                @if (nombreFotoSeleccionada()) { <p class="recipe-photo-hint">{{ nombreFotoSeleccionada() }}</p> }
                <button type="button" class="secondary" (click)="guardarFoto()" [disabled]="!fotoSeleccionada || subiendoFoto()">
                  {{ subiendoFoto() ? 'Guardando imagen...' : 'Guardar imagen de referencia' }}
                </button>
              }
            </section>
            <div class="recipe-builder">
              <div class="recipe-subheading"><h3>Ingredientes</h3><span class="counter">{{ receta().length }} agregados</span></div>
              @if (cargandoReceta()) { <div class="empty-state compact" role="status">Cargando ingredientes...</div> }
              @for (item of receta(); track item.id_ingrediente) {
                <div class="recipe-item">
                  <div class="recipe-info"><strong>{{ nombreIngrediente(item.id_ingrediente) }}</strong><small>Unidad: {{ unidadIngrediente(item.id_ingrediente) }}</small></div>
                  <label class="quantity"><span>Cantidad</span><input type="number" min="0.001" step="0.001" [attr.aria-label]="'Cantidad de ' + nombreIngrediente(item.id_ingrediente)" [disabled]="!puedeEditarRecetas()" [ngModel]="item.cantidad" (ngModelChange)="cambiarCantidad(item.id_ingrediente, +$event)" /></label>
                  @if (puedeEditarRecetas()) { <button class="remove" type="button" (click)="quitarIngrediente(item.id_ingrediente)">Quitar</button> }
                </div>
              } @empty { <div class="empty-state compact">Este producto aún no tiene receta. Selecciona los ingredientes para comenzar.</div> }
              @if (puedeEditarRecetas()) {
                <div class="add-ingredient"><label>Agregar ingrediente
                  <select [(ngModel)]="ingredienteSeleccionado" aria-label="Ingrediente para agregar">
                    <option [ngValue]="0">Selecciona un ingrediente...</option>
                    @for (i of ingredientesDisponibles(); track i.id_ingrediente) { <option [ngValue]="i.id_ingrediente">{{ i.nombre }} ({{ i.unidad }})</option> }
                  </select></label>
                  <button type="button" class="secondary" (click)="agregarIngrediente()" [disabled]="!ingredienteSeleccionado">+ Agregar</button>
                </div>
                <button class="save" type="button" (click)="guardarReceta()" [disabled]="guardando() || cargando() || cargandoReceta() || !receta().length">{{ guardando() ? 'Guardando...' : 'Guardar receta' }}</button>
              }
            </div>
          } @else {
            <div class="empty-state compact">Selecciona una tarjeta de arriba para consultar su preparación.</div>
          }
        </article>

        @if (puedeAdministrarInsumos()) {
          <article class="panel ingredients-panel">
            <div class="section-heading"><div><h2>Registro de insumos</h2><p>Da de alta ingredientes para utilizarlos en las recetas.</p></div></div>
            <form (ngSubmit)="crearIngrediente()">
              <label>Nombre <input name="nombre" [(ngModel)]="nuevo.nombre" placeholder="Ej. Queso mozzarella" maxlength="150" required /></label>
              <label>Unidad de medida
                <select name="unidad" [(ngModel)]="nuevo.id_unidad" required>
                  <option [ngValue]="0">Selecciona una unidad...</option>
                  @for (u of unidades(); track u.id_unidad) { <option [ngValue]="u.id_unidad">{{ u.nombre }} ({{ u.abreviatura }})</option> }
                </select>
              </label>
              <div class="double">
                <label>Stock mínimo <input name="minimo" type="number" min="0" step="0.001" [(ngModel)]="nuevo.stock_minimo" required /></label>
                <label>Costo por unidad ($) <input name="costo" type="number" min="0" step="0.01" [(ngModel)]="nuevo.costo_unitario" required /></label>
              </div>
              <p class="hint">Los insumos nuevos comienzan con stock 0. Las entradas se registran en Inventario.</p>
              <button class="save" type="submit" [disabled]="guardando() || cargando()">{{ guardando() ? 'Guardando...' : 'Registrar ingrediente' }}</button>
            </form>
            <h3 class="ingredient-heading">Ingredientes registrados</h3>
            <div class="ingredient-list">
              @for (item of ingredientes(); track item.id_ingrediente) {
                <div class="ingredient"><div><strong>{{ item.nombre }}</strong><small>{{ item.stock_actual }} {{ item.unidad }} disponibles</small></div>
                  <span class="pill" [class.low]="item.stock_actual <= item.stock_minimo">{{ item.stock_actual <= item.stock_minimo ? 'Stock bajo' : 'Disponible' }}</span>
                </div>
              } @empty { <p class="hint">Todavía no hay ingredientes.</p> }
            </div>
          </article>
        }
      </div>

      @if (recetaAEliminar(); as item) {
        <div class="modal-backdrop">
          <div class="modal-confirmacion" role="dialog" aria-modal="true" aria-labelledby="eliminar-titulo">
            <h2 id="eliminar-titulo">Eliminar receta</h2>
            <p>¿Eliminar la receta de <strong>{{ item.nombre }}</strong>? El producto seguirá disponible en el catálogo.</p>
            <div class="card-actions"><button type="button" class="secondary" (click)="recetaAEliminar.set(null)" [disabled]="guardando()">Cancelar</button><button type="button" class="remove" (click)="eliminarReceta()" [disabled]="guardando()">{{ guardando() ? 'Eliminando...' : 'Sí, eliminar receta' }}</button></div>
          </div>
        </div>
      }
    </section>
  `,
  styles: [`
    .recipe-photo-section{display:flex;flex-direction:column;gap:12px;padding:16px;background:#fffbf5;border:1px solid #ecd8bc;border-radius:14px;margin:16px 0}.recipe-photo-section h3{font-size:16px}.recipe-photo-section p{font-size:13px}.recipe-photo-preview{display:block;max-width:100%;width:280px;height:180px;object-fit:contain;background:#f8efdf;border-radius:12px;border:1px solid #eadac5}.recipe-photo-section input[type=file]{padding:9px;background:#fff;max-width:100%}.recipe-photo-section button{align-self:flex-start}.recipe-photo-hint{color:#806f79;font-size:12px}
    :host{display:block;min-width:0;color:#352334}*{box-sizing:border-box}.recetas-page{max-width:1450px;margin:0 auto;padding-bottom:36px}.heading{display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap;margin-bottom:24px}.eyebrow{color:#e84f18;font-size:12px;letter-spacing:1.4px;font-weight:800}h1{font-size:clamp(28px,3.2vw,38px);margin:9px 0;color:#40134e;line-height:1.15}h2{font-size:22px;color:#36203d;margin:0 0 7px}h3{font-size:17px;color:#3d2245;margin:0}p{margin:0;color:#806f79;line-height:1.5}.heading p{max-width:700px}.stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:0 0 22px}.stat,.panel{background:#fff;border:1px solid #ecdcd3;border-radius:18px;box-shadow:0 8px 28px #3b1b4508}.stat{padding:20px 22px;display:flex;flex-direction:column;gap:7px}.stat span{font-size:13px;color:#776b78;font-weight:600}.stat strong{font-size:32px;color:#4b145b;line-height:1.1}.stat small{font-size:12px;color:#988998}.panel{padding:26px;margin-bottom:22px;min-width:0}.section-heading{display:flex;justify-content:space-between;align-items:start;gap:14px;flex-wrap:wrap;margin-bottom:20px}.section-heading p{font-size:14px}.counter{font-size:12px;font-weight:800;color:#694e72;background:#f7effa;padding:8px 12px;border-radius:99px;white-space:nowrap}.filters{display:grid;grid-template-columns:minmax(240px,1.5fr) minmax(170px,1fr) minmax(160px,1fr);gap:14px;align-items:end;margin-bottom:22px}label{display:flex;flex-direction:column;gap:7px;font-size:13px;font-weight:700;color:#543b60}input,select{width:100%;min-width:0;border:1px solid #dfd1d5;border-radius:11px;background:#fff;color:#352334;padding:12px 13px;font:inherit;font-size:14px;min-height:45px}input:focus,select:focus{outline:2px solid #c99fe0;outline-offset:1px}.receta-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(245px,1fr));gap:16px}.receta-card{border:1px solid #e9dce7;border-radius:16px;padding:18px;display:flex;flex-direction:column;gap:16px;min-width:0;background:#fff;transition:border-color .2s,box-shadow .2s}.receta-card:hover,.receta-card.selected{border-color:#aa77c1;box-shadow:0 8px 24px #4b145b12}.card-top{display:flex;align-items:start;justify-content:space-between;gap:10px}.recipe-symbol{position:relative;overflow:hidden;width:56px;height:56px;flex-shrink:0;border-radius:12px;background:#fff2dd;display:grid;place-items:center;font-size:23px}.recipe-symbol img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:center;background:#fff6e5}.recipe-fallback{display:grid;place-items:center;width:100%;height:100%}.status{display:inline-flex;align-items:center;border-radius:99px;font-size:11px;font-weight:800;padding:7px 10px;background:#e9f7ed;color:#277846;white-space:nowrap}.status.pending{background:#fff0d8;color:#a76315}.category-label{display:block;color:#d15b2e;text-transform:uppercase;letter-spacing:1px;font-size:10px;font-weight:800;margin-bottom:8px}.card-body{flex:1}.card-body h3{font-size:17px;line-height:1.35;min-height:42px;overflow-wrap:anywhere;margin-bottom:8px}.card-body p{font-size:13px}.card-actions{display:flex;gap:9px;align-items:center;flex-wrap:wrap}.card-actions button{flex:1 1 auto}.receta-card .card-actions{border-top:1px solid #f1e8f1;padding-top:14px}.receta-card .card-actions .remove{flex:0 1 auto}button{border:0;border-radius:10px;padding:11px 14px;min-height:42px;font:inherit;font-size:13px;font-weight:800;cursor:pointer;transition:background .2s,opacity .2s}button.primary,.save{background:#4b145b;color:white}button.primary:hover,.save:hover{background:#662276}button.secondary{background:#f3e5f9;color:#4b145b}button.remove{background:#fff0f0;color:#b03f44}button:disabled{opacity:.55;cursor:not-allowed}.refresh{min-width:120px}.columns{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:20px;align-items:start}.columns.solo-recetas{grid-template-columns:1fr}.recipe-builder{display:flex;flex-direction:column;gap:16px;margin-top:20px}.recipe-subheading{display:flex;align-items:center;justify-content:space-between;gap:12px}.recipe-item{display:grid;grid-template-columns:minmax(0,1fr) minmax(100px,125px) auto;gap:12px;align-items:center;border:1px solid #eee3e7;background:#fffdfd;border-radius:12px;padding:13px}.recipe-info strong,.ingredient strong{display:block;font-size:14px}.recipe-info small,.ingredient small{display:block;font-size:12px;color:#887987;margin-top:4px}.quantity span{font-size:11px}.quantity input{min-height:40px}.add-ingredient{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:11px;padding:16px;border:1px dashed #dcbddb;border-radius:12px;background:#fdf8ff}.save{align-self:stretch}.empty-state{text-align:center;padding:28px 14px;color:#806e83;font-size:14px;background:#fcf9fc;border:1px dashed #e6d9e5;border-radius:12px;grid-column:1/-1}.empty-state.compact{padding:22px}.ingredients-panel form{display:flex;flex-direction:column;gap:14px}.double{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.hint{font-size:12px;color:#887888}.ingredient-heading{margin:27px 0 9px}.ingredient-list{max-height:320px;overflow:auto}.ingredient{display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:1px solid #f0e9ef;padding:12px 0}.pill{font-size:11px;font-weight:700;color:#247542;background:#e9f7ed;padding:7px 10px;border-radius:99px;white-space:nowrap}.pill.low{background:#fff0d8;color:#a76315}.message{border-radius:11px;padding:14px;margin-bottom:18px}.message.error{color:#a12020;background:#fff0ef}.message.success{color:#226b3a;background:#eaf8ee}.editor-backdrop{position:fixed;inset:0;background:#211229a6;z-index:2100}.editor.editor-modal{position:fixed;z-index:2101;top:50%;left:50%;transform:translate(-50%,-50%);width:min(760px,calc(100vw - 32px));max-height:calc(100dvh - 40px);overflow-y:auto;margin:0;padding:24px;box-shadow:0 24px 80px #0004}.editor-modal-toolbar{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #eadde6;padding-bottom:14px;margin-bottom:20px;color:#e84f18;font-size:11px;font-weight:800;letter-spacing:1.1px}.editor-close{color:#4b145b;background:#f3e5f9}.modal-backdrop{position:fixed;inset:0;background:#211229a6;display:flex;align-items:center;justify-content:center;padding:20px;z-index:2200}.modal-confirmacion{background:#fff;width:min(100%,460px);border-radius:18px;padding:26px;box-shadow:0 18px 56px #0002}.modal-confirmacion p{margin:12px 0 22px}@media(max-width:1050px){.columns{grid-template-columns:1fr}.filters{grid-template-columns:1fr 1fr}.filter-search{grid-column:1/-1}}@media(max-width:700px){.stats{grid-template-columns:1fr 1fr}.stats .stat:last-child{grid-column:1/-1}.receta-grid{grid-template-columns:1fr 1fr}.panel{padding:17px}}@media(max-width:550px){.receta-grid,.filters,.stats{grid-template-columns:1fr}.stats .stat:last-child,.filter-search{grid-column:auto}.recipe-item{grid-template-columns:1fr 110px}.recipe-item .remove{grid-column:1/-1}.add-ingredient{grid-template-columns:1fr}.heading{align-items:start}.card-body h3{min-height:0}}
  `]
})
export class RecetasPage implements OnInit {
  private readonly auth = inject(Auth);
  readonly busquedaReceta = signal('');
  readonly categoriaFiltro = signal('todas');
  readonly estadoFiltro = signal('todas');
  readonly catalogo = signal<RecetaResumen[]>([]);
  readonly recetaAEliminar = signal<RecetaResumen | null>(null);
  readonly editorAbierto = signal(false);
  readonly cargandoReceta = signal(false);
  readonly imagenReferencia = signal('');
  readonly nombreFotoSeleccionada = signal('');
  readonly subiendoFoto = signal(false);
  fotoSeleccionada: File | null = null;

  seleccionarFoto(evento: Event): void {
    const archivo = (evento.target as HTMLInputElement).files?.[0] ?? null;
    this.error.set('');
    this.fotoSeleccionada = null;
    this.nombreFotoSeleccionada.set('');
    if (!archivo) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(archivo.type) || archivo.size > 5 * 1024 * 1024) {
      this.error.set('Selecciona un JPG, PNG o WebP de máximo 5 MB.');
      return;
    }
    this.fotoSeleccionada = archivo;
    this.nombreFotoSeleccionada.set(archivo.name);
  }

  async cargarFoto(id: number): Promise<void> {
    this.imagenReferencia.set('');
    try {
      const datos = await this.solicitar(`/recetas/${id}/imagen`);
      if (this.productoId() === id) this.imagenReferencia.set(datos.imagen || '');
    } catch (e) {
      if (this.productoId() === id) this.error.set(e instanceof Error ? e.message : 'No se pudo cargar la imagen');
    }
  }

  async guardarFoto(): Promise<void> {
    const id = this.productoId();
    const archivo = this.fotoSeleccionada;
    if (!id || !archivo || this.subiendoFoto() || !this.puedeEditarRecetas()) return;
    this.subiendoFoto.set(true);
    this.error.set('');
    this.mensaje.set('');
    try {
      const datosFormulario = new FormData();
      datosFormulario.append('imagen', archivo);
      const datos = await this.solicitar(`/recetas/${id}/imagen`, {method:'POST',body:datosFormulario});
      if (this.productoId() === id) this.imagenReferencia.set(datos.imagen);
      this.fotoSeleccionada = null;
      this.nombreFotoSeleccionada.set('');
      this.mensaje.set('Imagen de referencia guardada correctamente.');
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'No se pudo guardar la imagen');
    } finally {
      this.subiendoFoto.set(false);
    }
  }


  puedeEditarRecetas(): boolean {
    const rol = this.auth.normalizarRol(this.auth.usuario()?.rol ?? '');
    return rol === 'cocinero' || rol === 'super admin' || rol === 'superadmin';
  }

  puedeAdministrarInsumos(): boolean {
    const rol = this.auth.normalizarRol(this.auth.usuario()?.rol ?? '');
    return rol === 'almacen' || rol === 'administrador' || rol === 'super admin' || rol === 'superadmin';
  }

  totalConReceta(): number {
    return this.catalogo().filter(x => x.total_ingredientes > 0).length;
  }

  totalSinReceta(): number {
    return this.catalogo().filter(x => x.total_ingredientes === 0).length;
  }

  categoriasRecetas(): string[] {
    return [...new Set(this.catalogo().map(x => x.categoria))].sort((a, b) => a.localeCompare(b));
  }

  imagenProducto(idProducto: number): string {
    return this.productos().find(p => p.id_producto === idProducto)?.imagen?.trim() ?? '';
  }

  ocultarImagen(evento: Event): void {
    const imagen = evento.target as HTMLImageElement;
    imagen.style.display = 'none';
  }

  simboloCategoria(categoria: string): string {
    const iconos: Record<string, string> = {
      Pizza: '🍕', Hamburguesa: '🍔', 'Hot Dog': '🌭', Sandwich: '🥪', Ensalada: '🥗'
    };
    return iconos[categoria] ?? '🍽️';
  }

  recetasFiltradas(): RecetaResumen[] {
    const busqueda = this.busquedaReceta().trim().toLocaleLowerCase('es-MX');
    return this.catalogo().filter(x =>
      x.nombre.toLocaleLowerCase('es-MX').includes(busqueda) &&
      (this.categoriaFiltro() === 'todas' || x.categoria === this.categoriaFiltro()) &&
      (this.estadoFiltro() === 'todas' || (this.estadoFiltro() === 'con' ? x.total_ingredientes > 0 : x.total_ingredientes === 0))
    );
  }

  solicitarEliminar(item: RecetaResumen): void {
    this.recetaAEliminar.set(item);
    this.error.set('');
  }

  async eliminarReceta(): Promise<void> {
    const item = this.recetaAEliminar();
    if (!item || this.guardando() || !this.puedeEditarRecetas()) return;
    this.guardando.set(true);
    this.error.set('');
    try {
      await this.solicitar(`/recetas/${item.id_producto}`, { method: 'DELETE', credentials: 'include' });
      if (this.productoId() === item.id_producto) this.receta.set([]);
      this.recetaAEliminar.set(null);
      await this.cargar();
      this.mensaje.set(`Receta de «${item.nombre}» eliminada correctamente.`);
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'No se pudo eliminar la receta');
    } finally {
      this.guardando.set(false);
    }
  }

  private readonly api = API_URL;
  readonly unidades = signal<Unidad[]>([]);
  readonly ingredientes = signal<Ingrediente[]>([]);
  readonly productos = signal<Producto[]>([]);
  readonly receta = signal<ItemReceta[]>([]);
  readonly productoId = signal(0);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly error = signal('');
  readonly mensaje = signal('');
  ingredienteSeleccionado = 0;
  nuevo = { nombre: '', id_unidad: 0, stock_minimo: 0, costo_unitario: 0 };

  ngOnInit(): void { void this.cargar(); }

  private async solicitar(url: string, opciones?: RequestInit): Promise<any> {
    const respuesta = await fetch(`${this.api}${url}`, { ...opciones, credentials: 'include' });
    const datos = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) throw new Error(datos.error || `Error HTTP ${respuesta.status}`);
    return datos;
  }

  async cargar(): Promise<void> {
    this.cargando.set(true);
    this.error.set('');
    try {
      const [unidades, ingredientes, productos, catalogo] = await Promise.all([
        this.solicitar('/unidades'),
        this.solicitar('/ingredientes'),
        this.solicitar('/productos'),
        this.solicitar('/recetas')
      ]);
      this.unidades.set(unidades);
      this.ingredientes.set(ingredientes);
      this.catalogo.set((catalogo as RecetaResumen[]).filter(x => x.categoria !== 'Bebida'));
      const permitidos = new Set((catalogo as RecetaResumen[]).filter(x => x.categoria !== 'Bebida').map(x => x.id_producto));
      this.productos.set((productos as Producto[]).filter(x => permitidos.has(x.id_producto)));
      if (this.productoId() && !permitidos.has(this.productoId())) { this.productoId.set(0); this.receta.set([]); }
      if (this.productoId()) await this.cargarReceta(this.productoId());
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'No fue posible cargar los datos');
    } finally {
      this.cargando.set(false);
    }
  }

  async crearIngrediente(): Promise<void> {
    this.error.set('');
    this.mensaje.set('');
    if (!this.nuevo.nombre.trim() || !this.nuevo.id_unidad) {
      this.error.set('Completa el nombre y la unidad de medida.');
      return;
    }
    this.guardando.set(true);
    try {
      await this.solicitar('/ingredientes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.nuevo)
      });
      this.nuevo = { nombre: '', id_unidad: 0, stock_minimo: 0, costo_unitario: 0 };
      await this.cargar();
      this.mensaje.set('Ingrediente registrado correctamente.');
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'Error al registrar el ingrediente');
    } finally {
      this.guardando.set(false);
    }
  }

  async abrirEditor(id: number): Promise<void> {
    this.editorAbierto.set(true);
    await this.seleccionarProducto(id);
  }

  cerrarEditor(): void {
    this.editorAbierto.set(false);
  }

  async seleccionarProducto(id: number): Promise<void> {
    if (id && !this.catalogo().some(x => x.id_producto === id)) return;
    this.productoId.set(id);
    this.imagenReferencia.set('');
    this.fotoSeleccionada = null;
    this.nombreFotoSeleccionada.set('');
    this.receta.set([]);
    this.ingredienteSeleccionado = 0;
    this.error.set('');
    this.mensaje.set('');
    if (id) await Promise.all([this.cargarReceta(id), this.cargarFoto(id)]);
  }

  private async cargarReceta(id: number): Promise<void> {
    this.cargandoReceta.set(true);
    try {
      const datos: RecetaAPI[] = await this.solicitar(`/recetas/${id}`);
      if (this.productoId() === id) {
        this.receta.set(datos.map(i => ({ id_ingrediente: i.id_ingrediente, cantidad: i.cantidad })));
      }
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'Error al cargar la receta');
    } finally {
      this.cargandoReceta.set(false);
    }
  }

  ingredientesDisponibles(): Ingrediente[] {
    const elegidos = new Set(this.receta().map(i => i.id_ingrediente));
    return this.ingredientes().filter(i => i.activo && !elegidos.has(i.id_ingrediente));
  }

  agregarIngrediente(): void {
    if (!this.ingredientesDisponibles().some(i => i.id_ingrediente === this.ingredienteSeleccionado)) return;
    this.receta.update(items => [...items, { id_ingrediente: this.ingredienteSeleccionado, cantidad: 1 }]);
    this.ingredienteSeleccionado = 0;
  }

  quitarIngrediente(id: number): void {
    this.receta.update(items => items.filter(i => i.id_ingrediente !== id));
  }

  cambiarCantidad(id: number, cantidad: number): void {
    this.receta.update(items => items.map(i => i.id_ingrediente === id ? { ...i, cantidad } : i));
  }

  nombreIngrediente(id: number): string {
    return this.ingredientes().find(i => i.id_ingrediente === id)?.nombre ?? 'Ingrediente';
  }

  unidadIngrediente(id: number): string {
    return this.ingredientes().find(i => i.id_ingrediente === id)?.unidad ?? '';
  }

  async guardarReceta(): Promise<void> {
    if (!this.productoId() || !this.receta().length) return;
    if (this.receta().some(i => !Number.isFinite(i.cantidad) || i.cantidad <= 0 || Math.round(i.cantidad * 1000) !== i.cantidad * 1000)) {
      this.error.set('Las cantidades deben ser mayores a cero y tener máximo tres decimales.');
      return;
    }
    this.error.set('');
    this.mensaje.set('');
    this.guardando.set(true);
    try {
      await this.solicitar(`/recetas/${this.productoId()}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ingredientes: this.receta() })
      });
      await this.cargar();
      this.mensaje.set('Receta guardada correctamente.');
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'No se pudo guardar la receta');
    } finally {
      this.guardando.set(false);
    }
  }
}
