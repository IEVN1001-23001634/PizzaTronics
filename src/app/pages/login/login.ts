
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { API_ORIGEN } from '../../core/api';

interface Usuario {
  id_empleado: number;
  nombre: string;
  apellido_paterno: string;
  correo: string;
  id_rol: number;
  rol: string;
}

interface RespuestaLogin {
  success?: boolean;
  usuario?: Usuario;
  error?: string;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="login-page">
      <div class="login-card">

        <a routerLink="/" class="brand">
          <img
            src="/Logo_PizzaTronics.png"
            alt="PizzaTronics"
          />
        </a>

        <div class="heading">
          <span class="eyebrow">PIZZATRONICS / PERSONAL</span>

          <h1>¡Bienvenido de nuevo!</h1>

          <p>
            Inicia sesión con tus credenciales para acceder
            a tu área de trabajo.
          </p>
        </div>

        <form (ngSubmit)="iniciarSesion()">

          <label>
            Correo electrónico

            <input
              type="email"
              name="correo"
              [(ngModel)]="correo"
              placeholder="empleado@pizzatronics.com"
              autocomplete="username"
              [disabled]="cargando()"
              required
            />
          </label>

          <label>
            Contraseña

            <input
              [type]="mostrarPassword() ? 'text' : 'password'"
              name="password"
              [(ngModel)]="password"
              placeholder="Ingresa tu contraseña"
              autocomplete="current-password"
              [disabled]="cargando()"
              required
            />
          </label>

          <label class="show-password">
            <input
              type="checkbox"
              name="mostrarPassword"
              [ngModel]="mostrarPassword()"
              (ngModelChange)="mostrarPassword.set($event)"
            />
            Mostrar contraseña
          </label>

          @if (error()) {
            <div class="error-message" role="alert">
              {{ error() }}
            </div>
          }

          <button
            type="submit"
            class="login-button"
            [disabled]="cargando() || !correo.trim() || !password"
          >
            @if (cargando()) {
              Iniciando sesión...
            } @else {
              Iniciar sesión
            }
          </button>
        </form>

        <div class="footer">
          <a routerLink="/">
            ← Volver a PizzaTronics
          </a>

          <p>© PizzaTronics · Sistema de gestión</p>
        </div>

      </div>
    </div>
  `,
  
styles: [`
  :host {
    display: block;
    min-height: 100dvh;
    font-family: 'Baloo 2', Arial, sans-serif;
  }

  * {
    box-sizing: border-box;
  }

  .login-page {
    min-height: 100dvh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: #FFF8E7;
  }

  .login-card {
    width: 100%;
    max-width: 460px;
    padding: 32px;
    border: 2px solid #EEDFC5;
    border-radius: 24px;
    background: #FFFFFF;
    box-shadow: 0 18px 50px rgba(75, 20, 91, 0.08);
  }

  .brand {
    display: flex;
    justify-content: center;
    margin-bottom: 15px;
  }

  .brand img {
    width: 140px;
    height: 90px;
    object-fit: contain;
  }

  .heading {
    margin-bottom: 22px;
    text-align: center;
  }

  .eyebrow {
    color: #E84F18;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 2px;
  }

  h1 {
    margin: 10px 0;
    font-size: clamp(25px, 3vw, 32px);
    line-height: 1.15;
    color: #4B145B;
    font-weight: 800;
  }

  .heading p {
    margin: 8px 0 0;
    color: #806B58;
    font-size: 13px;
    line-height: 1.5;
  }

  form {
    display: flex;
    flex-direction: column;
    gap: 15px;
  }

  label {
    display: flex;
    flex-direction: column;
    gap: 7px;
    color: #4B145B;
    font-size: 14px;
    font-weight: 700;
  }

  input:not([type="checkbox"]) {
    width: 100%;
    min-width: 0;
    padding: 12px 14px;
    border: 2px solid #E8D9BF;
    border-radius: 12px;
    background: #FFFFFF;
    color: #352334;
    font: inherit;
    font-size: 15px;
    outline: none;
    transition: border-color 0.2s;
  }

  input:focus {
    border-color: #7B2CBF;
  }

  .show-password {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 9px;
    margin-top: -2px;
    cursor: pointer;
    font-size: 13px;
    color: #806B58;
  }

  .show-password input {
    width: 16px;
    height: 16px;
    accent-color: #4B145B;
  }

  .login-button {
    width: 100%;
    min-height: 48px;
    padding: 12px 15px;
    border: none;
    border-radius: 12px;
    background: #4B145B;
    color: #FFFFFF;
    font: inherit;
    font-size: 16px;
    font-weight: 800;
    cursor: pointer;
    transition: background 0.2s;
  }

  .login-button:hover:not(:disabled) {
    background: #703080;
  }

  .login-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .error-message {
    padding: 12px;
    border: 1px solid #EFBCBC;
    border-radius: 10px;
    background: #FFF0F0;
    color: #A12020;
    font-size: 13px;
  }

  .footer {
    margin-top: 20px;
    text-align: center;
  }

  .footer a {
    color: #4B145B;
    font-weight: 800;
    text-decoration: none;
    font-size: 13px;
  }

  .footer p {
    margin: 10px 0 0;
    color: #998677;
    font-size: 11px;
  }

  @media (max-width: 600px) {
    .login-page {
      padding: 14px;
      align-items: center;
    }

    .login-card {
      padding: 25px 20px;
      border-radius: 18px;
    }

    .brand img {
      width: 120px;
      height: 75px;
    }

    h1 {
      font-size: 27px;
    }

    .heading {
      margin-bottom: 20px;
    }

    .heading p {
      font-size: 13px;
    }

    input:not([type="checkbox"]) {
      font-size: 16px;
    }
  }

  @media (max-height: 750px) {
    .login-page {
      align-items: flex-start;
      padding-top: 20px;
      padding-bottom: 20px;
    }

    .login-card {
      padding-top: 22px;
      padding-bottom: 22px;
    }

    .brand {
      margin-bottom: 10px;
    }

    .brand img {
      width: 110px;
      height: 65px;
    }

    .heading {
      margin-bottom: 15px;
    }

    form {
      gap: 12px;
    }

    .footer {
      margin-top: 15px;
    }
  }

  @media (max-width: 360px) {
    .login-page {
      padding: 8px;
    }

    .login-card {
      padding: 20px 15px;
    }

    h1 {
      font-size: 24px;
    }
  }
`]
})
export class LoginPage {
  correo = '';
  password = '';

  readonly cargando = signal(false);
  readonly error = signal('');
  readonly mostrarPassword = signal(false);

  private readonly API = API_ORIGEN;

  constructor(private router: Router) {}

  async iniciarSesion(): Promise<void> {
    if (this.cargando()) {
      return;
    }

    this.error.set('');
    this.cargando.set(true);

    try {
      const respuesta = await fetch(`${this.API}/api/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          correo: this.correo.trim(),
          password: this.password
        })
      });

      const datos: RespuestaLogin = await respuesta.json();

      if (!respuesta.ok || !datos.success || !datos.usuario) {
        throw new Error(
          datos.error || 'No fue posible iniciar sesión.'
        );
      }

      const usuario = datos.usuario;


const rutas: Record<string, string> = {
  'super admin': '/admin',
  'superadmin': '/admin',
  administrador: '/admin',
  cajero: '/admin/pedidos',
  cocinero: '/admin/cocina',
  repartidor: '/admin/repartidor',
  almacen: '/admin/inventario'
};

const rolNormalizado = usuario.rol
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .trim()
  .toLowerCase();

const destino = rutas[rolNormalizado];


      if (!destino) {
        throw new Error(
          'El empleado no tiene un panel asignado.'
        );
      }

      this.password = '';

      const navegacion = await this.router.navigateByUrl(destino);

      if (!navegacion) {
        throw new Error('No se pudo abrir el panel del empleado.');
      }
    } catch (error) {
      this.error.set(
        error instanceof Error
          ? error.message
          : 'Error de conexión con Flask.'
      );
    } finally {
      this.cargando.set(false);
    }
  }
}
