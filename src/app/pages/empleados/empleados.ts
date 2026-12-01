
import {
  Component,
  OnInit,
  computed,
  signal
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { API_URL } from '../../core/api';

interface Rol {
  id_rol: number;
  nombre: string;
  descripcion: string | null;
}

interface Empleado {
  id_empleado: number;
  id_rol: number;
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string | null;
  correo: string;
  telefono: string | null;
  rol: string;
  estado: 'activo' | 'inactivo';
  fecha_registro: string;
}

interface FormularioEmpleado {
  id_rol: number;
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string;
  correo: string;
  telefono: string;
  estado: 'activo' | 'inactivo';
  password: string;
}

@Component({
  selector: 'app-empleados',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="empleados-page">
      <header class="page-header">
        <div>
          <span class="eyebrow">PIZZATRONICS / ADMINISTRACIÓN</span>
          <h1>Gestión de empleados</h1>
        </div>

        <button
          class="primary"
          type="button"
          (click)="nuevo()"
        >
          + Nuevo empleado
        </button>
      </header>

      @if (error()) {
        <div class="notice error" role="alert">
          {{ error() }}
          <button type="button" (click)="error.set('')">×</button>
        </div>
      }

      @if (mensaje()) {
        <div class="notice success" role="status">
          {{ mensaje() }}
          <button type="button" (click)="mensaje.set('')">×</button>
        </div>
      }

      <div class="stats">
        <article>
          <span>Total de empleados</span>
          <strong>{{ empleados().length }}</strong>
          <small>Personal registrado</small>
        </article>

        <article>
          <span>Empleados activos</span>
          <strong>{{ totalActivos() }}</strong>
          <small>Cuentas habilitadas</small>
        </article>

        <article>
          <span>Empleados inactivos</span>
          <strong>{{ empleados().length - totalActivos() }}</strong>
          <small>Cuentas deshabilitadas</small>
        </article>

        <article>
          <span>Roles disponibles</span>
          <strong>{{ roles().length }}</strong>
          <small>Áreas de trabajo</small>
        </article>
      </div>

      <section class="panel">
        <div class="panel-header">
          <div>
            <h2>Personal registrado</h2>
            <p>Consulta y modifica las cuentas de los empleados.</p>
          </div>

          <button
            type="button"
            class="secondary"
            [disabled]="cargando()"
            (click)="cargar()"
          >
            Actualizar
          </button>
        </div>

        <div class="filters">
          <input
            type="search"
            placeholder="Buscar empleado o correo..."
            [ngModel]="busqueda()"
            (ngModelChange)="busqueda.set($event)"
          />

          <select
            [ngModel]="filtroRol()"
            (ngModelChange)="filtroRol.set(+$event)"
          >
            <option [ngValue]="0">Todos los roles</option>
            @for (rol of roles(); track rol.id_rol) {
              <option [ngValue]="rol.id_rol">{{ rol.nombre }}</option>
            }
          </select>

          <select
            [ngModel]="filtroEstado()"
            (ngModelChange)="filtroEstado.set($event)"
          >
            <option value="todos">Todos los estados</option>
            <option value="activo">Activos</option>
            <option value="inactivo">Inactivos</option>
          </select>
        </div>

        @if (cargando() && !cargado()) {
          <div class="empty">Cargando empleados...</div>
        } @else if (!filtrados().length) {
          <div class="empty">No se encontraron empleados.</div>
        } @else {
          <div class="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Empleado</th>
                  <th>Correo</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Registro</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                @for (empleado of filtrados(); track empleado.id_empleado) {
                  <tr>
                    <td>
                      <div class="employee">
                        <div class="avatar">
                          {{ iniciales(empleado) }}
                        </div>
                        <div>
                          <strong>{{ nombreCompleto(empleado) }}</strong>
                          <small>{{ empleado.telefono || 'Sin teléfono' }}</small>
                        </div>
                      </div>
                    </td>

                    <td>{{ empleado.correo }}</td>

                    <td>
                      <span class="role">{{ empleado.rol }}</span>
                    </td>

                    <td>
                      <span
                        class="status"
                        [class.inactive]="empleado.estado === 'inactivo'"
                      >
                        {{ empleado.estado }}
                      </span>
                    </td>

                    <td>{{ fecha(empleado.fecha_registro) }}</td>

                    <td>
                      <div class="actions">
                        <button
                          type="button"
                          class="secondary small"
                          (click)="editar(empleado)"
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          class="secondary small"
                          (click)="abrirPassword(empleado)"
                        >
                          Contraseña
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </section>

      @if (modalVisible()) {
        <div class="modal-backdrop">
          <div class="modal" role="dialog" aria-modal="true">
            <div class="modal-header">
              <div>
                <span class="eyebrow">PERSONAL PIZZATRONICS</span>
                <h2>
                  {{ empleadoEditando() ? 'Editar empleado' : 'Nuevo empleado' }}
                </h2>
              </div>

              <button
                type="button"
                class="close"
                [disabled]="guardando()"
                (click)="cerrarModal()"
              >
                ×
              </button>
            </div>

            <form (ngSubmit)="guardar()">
              <div class="form-grid">
                <label>
                  Nombre
                  <input
                    name="nombre"
                    [(ngModel)]="formulario.nombre"
                    maxlength="100"
                    required
                  />
                </label>

                <label>
                  Apellido paterno
                  <input
                    name="apellido_paterno"
                    [(ngModel)]="formulario.apellido_paterno"
                    maxlength="100"
                    required
                  />
                </label>

                <label>
                  Apellido materno
                  <input
                    name="apellido_materno"
                    [(ngModel)]="formulario.apellido_materno"
                    maxlength="100"
                  />
                </label>

                <label>
                  Teléfono
                  <input
                    name="telefono"
                    [(ngModel)]="formulario.telefono"
                    maxlength="20"
                  />
                </label>

                <label class="full">
                  Correo electrónico
                  <input
                    type="email"
                    name="correo"
                    [(ngModel)]="formulario.correo"
                    maxlength="150"
                    required
                  />
                </label>

                <label>
                  Rol
                  <select
                    name="id_rol"
                    [(ngModel)]="formulario.id_rol"
                    required
                  >
                    <option [ngValue]="0">Seleccionar rol</option>
                    @for (rol of roles(); track rol.id_rol) {
                      <option [ngValue]="rol.id_rol">
                        {{ rol.nombre }}
                      </option>
                    }
                  </select>
                </label>

                @if (empleadoEditando()) {
                  <label>
                    Estado
                    <select
                      name="estado"
                      [(ngModel)]="formulario.estado"
                    >
                      <option value="activo">Activo</option>
                      <option value="inactivo">Inactivo</option>
                    </select>
                  </label>
                } @else {
                  <label>
                    Contraseña inicial
                    <input
                      type="password"
                      name="password"
                      [(ngModel)]="formulario.password"
                      minlength="8"
                      maxlength="128"
                      autocomplete="new-password"
                      required
                    />
                  </label>
                }
              </div>

              @if (errorModal()) {
                <div class="notice error">{{ errorModal() }}</div>
              }

              <div class="modal-actions">
                <button
                  type="button"
                  class="secondary"
                  [disabled]="guardando()"
                  (click)="cerrarModal()"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  class="primary"
                  [disabled]="guardando() || !formularioValido()"
                >
                  {{ guardando() ? 'Guardando...' : 'Guardar empleado' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      @if (empleadoPassword(); as empleado) {
        <div class="modal-backdrop">
          <div class="modal password-modal" role="dialog" aria-modal="true">
            <div class="modal-header">
              <div>
                <span class="eyebrow">SEGURIDAD DE CUENTA</span>
                <h2>Restablecer contraseña</h2>
                <p>{{ nombreCompleto(empleado) }}</p>
              </div>

              <button
                type="button"
                class="close"
                [disabled]="guardando()"
                (click)="cerrarPassword()"
              >
                ×
              </button>
            </div>

            <form (ngSubmit)="guardarPassword()">
              <label>
                Nueva contraseña
                <input
                  type="password"
                  name="nuevaPassword"
                  [ngModel]="nuevaPassword()"
                  (ngModelChange)="nuevaPassword.set($event)"
                  minlength="8"
                  maxlength="128"
                  autocomplete="new-password"
                  required
                />
              </label>

              <p class="hint">
                La contraseña debe tener entre 8 y 128 caracteres.
              </p>

              @if (errorModal()) {
                <div class="notice error">{{ errorModal() }}</div>
              }

              <div class="modal-actions">
                <button
                  type="button"
                  class="secondary"
                  [disabled]="guardando()"
                  (click)="cerrarPassword()"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  class="primary"
                  [disabled]="guardando() || nuevaPassword().length < 8"
                >
                  {{ guardando() ? 'Actualizando...' : 'Cambiar contraseña' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </section>
  `,
  styles: [`
    :host { display:block; color:#302036; }
    * { box-sizing:border-box; }
    button, input, select { font:inherit; }
    button { cursor:pointer; }
    button:disabled { opacity:.55; cursor:not-allowed; }
    .empleados-page { max-width:1450px; margin:auto; padding-bottom:32px; }
    .page-header { display:flex; align-items:center; justify-content:space-between; gap:18px; margin-bottom:26px; }
    .page-header h1 { margin:8px 0; font-size:clamp(26px,3vw,38px); color:#351a41; }
    .page-header p, .panel-header p { margin:0; color:#887888; }
    .eyebrow { color:#e84f18; font-weight:800; font-size:12px; letter-spacing:1.3px; }
    .primary, .secondary { border:0; border-radius:12px; padding:12px 20px; font-weight:700; }
    .primary { background:#4b145b; color:white; }
    .primary:hover:not(:disabled) { background:#69237b; }
    .secondary { background:#f3e8f5; color:#4b145b; }
    .stats { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:18px; margin-bottom:24px; }
    .stats article { display:flex; flex-direction:column; gap:10px; background:white; border:1px solid #efded2; border-radius:18px; padding:24px; }
    .stats span { font-size:14px; color:#8b7589; }
    .stats strong { font-size:32px; color:#4b145b; }
    .stats small { color:#978898; font-size:12px; }
    .panel { background:white; border:1px solid #efded2; border-radius:18px; padding:26px; }
    .panel-header { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:20px; }
    .panel-header h2 { margin:0 0 6px; font-size:24px; }
    .filters { display:grid; grid-template-columns:2fr 1fr 1fr; gap:12px; margin-bottom:20px; }
    .filters input, .filters select, .form-grid input, .form-grid select, .password-modal input { min-width:0; width:100%; border:1px solid #ded2df; background:white; border-radius:12px; padding:13px; color:#35263d; outline:none; }
    input:focus, select:focus { border-color:#82419b; }
    .table-wrapper { overflow-x:auto; }
    table { width:100%; min-width:850px; border-collapse:collapse; text-align:left; }
    th { background:#fff7e9; font-size:13px; color:#56385f; }
    th, td { padding:15px 13px; border-bottom:1px solid #f0e8e5; }
    td { font-size:14px; }
    .employee { display:flex; align-items:center; gap:11px; }
    .employee strong { display:block; }
    .employee small { display:block; margin-top:4px; color:#8f808f; }
    .avatar { flex-shrink:0; display:flex; align-items:center; justify-content:center; width:39px; height:39px; background:#fff1e7; color:#e84f18; border-radius:12px; font-weight:800; }
    .role { display:inline-block; padding:6px 10px; border-radius:9px; background:#f3e8f5; color:#5a2869; font-size:12px; font-weight:700; }
    .status { display:inline-block; padding:6px 12px; border-radius:20px; background:#e6f6ea; color:#207440; text-transform:capitalize; font-size:12px; font-weight:700; }
    .status.inactive { background:#ffe9e9; color:#ae3333; }
    .actions { display:flex; gap:8px; }
    .small { padding:9px 12px; font-size:12px; white-space:nowrap; }
    .empty { text-align:center; padding:36px; color:#8d7d8d; }
    .notice { display:flex; justify-content:space-between; gap:14px; align-items:center; padding:13px 16px; margin-bottom:18px; border-radius:12px; }
    .notice.error { background:#fff0f0; color:#a22b2b; border:1px solid #f0c7c7; }
    .notice.success { background:#eef9f0; color:#276b3b; border:1px solid #c4e8ce; }
    .notice button { border:0; background:none; color:inherit; }
    .modal-backdrop { position:fixed; inset:0; z-index:1000; display:flex; align-items:center; justify-content:center; padding:16px; background:rgba(22,15,28,.64); }
    .modal { width:100%; max-width:660px; max-height:90dvh; overflow-y:auto; background:white; border-radius:22px; padding:28px; box-shadow:0 20px 65px #0003; }
    .modal-header { display:flex; justify-content:space-between; gap:16px; margin-bottom:22px; }
    .modal-header h2 { margin:6px 0; font-size:25px; }
    .modal-header p { margin:0; color:#867586; }
    .close { border:0; background:none; font-size:27px; color:#6b586c; }
    .form-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px; }
    .form-grid label, .password-modal label { display:flex; flex-direction:column; gap:8px; font-size:13px; font-weight:700; color:#4b2b56; }
    .form-grid .full { grid-column:1/-1; }
    .modal-actions { display:flex; justify-content:flex-end; gap:10px; margin-top:25px; }
    .password-modal { max-width:480px; }
    .hint { font-size:12px; color:#897889; }
    @media(max-width:1100px) { .stats { grid-template-columns:repeat(2,minmax(0,1fr)); } }
    @media(max-width:700px) {
      .page-header { align-items:flex-start; flex-direction:column; }
      .stats { grid-template-columns:1fr 1fr; }
      .filters { grid-template-columns:1fr; }
      .panel { padding:16px; }
      .modal { padding:20px; }
      .form-grid { grid-template-columns:1fr; }
      .modal-actions { flex-wrap:wrap; }
      .modal-actions button { flex:1; }
    }
    @media(max-width:380px) { .stats { grid-template-columns:1fr; } }
  `]
})
export class EmpleadosPage implements OnInit {
  private readonly api = API_URL;

  readonly empleados = signal<Empleado[]>([]);
  readonly roles = signal<Rol[]>([]);
  readonly cargando = signal(false);
  readonly cargado = signal(false);
  readonly guardando = signal(false);
  readonly error = signal('');
  readonly mensaje = signal('');
  readonly errorModal = signal('');
  readonly busqueda = signal('');
  readonly filtroRol = signal(0);
  readonly filtroEstado = signal('todos');
  readonly modalVisible = signal(false);
  readonly empleadoEditando = signal<Empleado | null>(null);
  readonly empleadoPassword = signal<Empleado | null>(null);
  readonly nuevaPassword = signal('');

  private tokenCsrf = '';

  formulario: FormularioEmpleado = this.formularioVacio();

  readonly totalActivos = computed(() =>
    this.empleados().filter(e => e.estado === 'activo').length
  );

  readonly filtrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();

    return this.empleados().filter(e => {
      const coincideTexto = (
        `${e.nombre} ${e.apellido_paterno} ${e.apellido_materno || ''} ${e.correo}`
      ).toLowerCase().includes(texto);

      return coincideTexto
        && (this.filtroRol() === 0 || e.id_rol === this.filtroRol())
        && (
          this.filtroEstado() === 'todos'
          || e.estado === this.filtroEstado()
        );
    });
  });

  ngOnInit(): void {
    void this.cargar();
  }

  private formularioVacio(): FormularioEmpleado {
    return {
      id_rol: 0,
      nombre: '',
      apellido_paterno: '',
      apellido_materno: '',
      correo: '',
      telefono: '',
      estado: 'activo',
      password: ''
    };
  }

  private async solicitar(
    ruta: string,
    opciones: RequestInit = {}
  ): Promise<any> {
    const respuesta = await fetch(`${this.api}${ruta}`, {
      ...opciones,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(opciones.headers || {}),
        ...(opciones.method && opciones.method !== 'GET'
          ? { 'X-CSRF-Token': this.tokenCsrf }
          : {})
      }
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(datos.error || 'Error de comunicación con el servidor');
    }

    return datos;
  }


async cargar(): Promise<void> {
  if (this.cargando()) {
    return;
  }

  this.cargando.set(true);
  this.error.set('');

  try {
    const [empleados, roles] = await Promise.all([
      this.solicitar('/empleados'),
      this.solicitar('/empleados/roles')
    ]);

    const csrf = await this.solicitar('/empleados/csrf');

    if (!csrf.token) {
      throw new Error('No se pudo obtener el token de seguridad.');
    }

    this.empleados.set(empleados);
    this.roles.set(roles);
    this.tokenCsrf = csrf.token;
    this.cargado.set(true);

  } catch (e) {
    this.tokenCsrf = '';

    this.error.set(
      e instanceof Error
        ? e.message
        : 'No se pudieron cargar los empleados'
    );
  } finally {
    this.cargando.set(false);
  }
}


  nuevo(): void {
    this.formulario = this.formularioVacio();
    this.empleadoEditando.set(null);
    this.errorModal.set('');
    this.modalVisible.set(true);
  }

  editar(empleado: Empleado): void {
    this.formulario = {
      id_rol: empleado.id_rol,
      nombre: empleado.nombre,
      apellido_paterno: empleado.apellido_paterno,
      apellido_materno: empleado.apellido_materno || '',
      correo: empleado.correo,
      telefono: empleado.telefono || '',
      estado: empleado.estado,
      password: ''
    };

    this.empleadoEditando.set(empleado);
    this.errorModal.set('');
    this.modalVisible.set(true);
  }

  cerrarModal(): void {
    if (!this.guardando()) {
      this.modalVisible.set(false);
    }
  }

  formularioValido(): boolean {
    return !!(
      this.formulario.nombre.trim()
      && this.formulario.apellido_paterno.trim()
      && this.formulario.correo.trim()
      && this.formulario.id_rol > 0
      && (
        this.empleadoEditando()
        || this.formulario.password.length >= 8
      )
    );
  }

  async guardar(): Promise<void> {
    if (!this.formularioValido() || this.guardando()) {
      return;
    }

    const empleado = this.empleadoEditando();

    this.guardando.set(true);
    this.errorModal.set('');

    try {
      const datos: any = {
        id_rol: Number(this.formulario.id_rol),
        nombre: this.formulario.nombre.trim(),
        apellido_paterno: this.formulario.apellido_paterno.trim(),
        apellido_materno: this.formulario.apellido_materno.trim() || null,
        correo: this.formulario.correo.trim(),
        telefono: this.formulario.telefono.trim() || null
      };

      if (empleado) {
        datos.estado = this.formulario.estado;

        await this.solicitar(`/empleados/${empleado.id_empleado}`, {
          method: 'PATCH',
          body: JSON.stringify(datos)
        });
      } else {
        datos.password = this.formulario.password;

        await this.solicitar('/empleados', {
          method: 'POST',
          body: JSON.stringify(datos)
        });
      }

      this.modalVisible.set(false);
      this.mensaje.set(
        empleado
          ? 'Empleado actualizado correctamente.'
          : 'Empleado registrado correctamente.'
      );

      await this.cargar();
    } catch (e) {
      this.errorModal.set(
        e instanceof Error ? e.message : 'No se pudo guardar el empleado'
      );
    } finally {
      this.guardando.set(false);
    }
  }

  abrirPassword(empleado: Empleado): void {
    this.empleadoPassword.set(empleado);
    this.nuevaPassword.set('');
    this.errorModal.set('');
  }

  cerrarPassword(): void {
    if (!this.guardando()) {
      this.empleadoPassword.set(null);
    }
  }

  async guardarPassword(): Promise<void> {
    const empleado = this.empleadoPassword();

    if (!empleado || this.guardando() || this.nuevaPassword().length < 8) {
      return;
    }

    this.guardando.set(true);
    this.errorModal.set('');

    try {
      await this.solicitar(
        `/empleados/${empleado.id_empleado}/password`,
        {
          method: 'PUT',
          body: JSON.stringify({
            password: this.nuevaPassword()
          })
        }
      );

      this.empleadoPassword.set(null);
      this.nuevaPassword.set('');
      this.mensaje.set('Contraseña actualizada correctamente.');
    } catch (e) {
      this.errorModal.set(
        e instanceof Error ? e.message : 'No se pudo cambiar la contraseña'
      );
    } finally {
      this.guardando.set(false);
    }
  }

  nombreCompleto(empleado: Empleado): string {
    return [
      empleado.nombre,
      empleado.apellido_paterno,
      empleado.apellido_materno
    ].filter(Boolean).join(' ');
  }

  iniciales(empleado: Empleado): string {
    return (
      empleado.nombre.charAt(0)
      + empleado.apellido_paterno.charAt(0)
    ).toUpperCase();
  }

  fecha(valor: string): string {
    return new Date(valor).toLocaleDateString('es-MX');
  }
}