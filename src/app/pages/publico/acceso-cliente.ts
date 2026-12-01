import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { API_URL } from '../../core/api';

@Component({
  selector: 'app-acceso-cliente-publico',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <main class="pagina">
      <section class="panel">
        <a routerLink="/menu" class="logo" aria-label="Volver a PizzaTronics">
          <img src="/Logo_PizzaTronics.png" alt="PizzaTronics" />
        </a>
        <span class="etiqueta">PIZZATRONICS / ACCESO PRIVADO</span>
        <h1>🔐 Accede a tu pedido</h1>
        <p>Introduce el código o enlace privado que recibiste al confirmar tu pedido a domicilio.</p>
        <form (ngSubmit)="acceder()" class="formulario">
          <label for="clave">Código o enlace de seguimiento</label>
          <input id="clave" name="clave" [(ngModel)]="clave" autocomplete="off" placeholder="Pega tu código privado" required [disabled]="cargando()" />
          @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
          <button type="submit" [disabled]="cargando() || !clave.trim()">
            {{ cargando() ? 'Verificando...' : 'Entrar a mi pedido' }}
          </button>
        </form>
        <p class="nota">Mantén tu código en privado para proteger los detalles de tu pedido.</p>
        <a class="volver" routerLink="/menu">← Regresar al menú</a>
      </section>
    </main>
  `,
  styles: [`
    :host{display:block;min-height:100dvh;font-family:'Baloo 2',Arial,sans-serif;color:#4b145b}
    *{box-sizing:border-box}
    .pagina{min-height:100dvh;display:grid;place-items:center;padding:22px;background:#fff8e7 url('/fondo-pizzatronics.png') center/cover no-repeat}
    .panel{width:min(590px,100%);padding:clamp(24px,5vw,46px);border:3px solid #f4c542;border-radius:26px;background:rgba(255,253,248,.97);text-align:center;box-shadow:0 15px 40px rgba(75,20,91,.15)}
    .logo{display:inline-block;width:150px}.logo img{display:block;width:100%}
    .etiqueta{display:block;font-size:12px;font-weight:800;letter-spacing:2px;color:#e84f18}
    h1{margin:12px 0;font-size:clamp(27px,4vw,38px)}p{color:#765a49;line-height:1.5}
    .formulario{display:grid;gap:12px;margin-top:26px;text-align:left}
    label{font-weight:800}input{width:100%;border:2px solid #e5d6bb;border-radius:12px;padding:15px;font:inherit;font-size:15px}
    input:focus-visible{outline:3px solid #f4c542;outline-offset:2px}
    button{border:0;border-radius:30px;padding:14px 16px;background:#4b145b;color:#fff;font:inherit;font-weight:800;cursor:pointer}
    button:disabled{opacity:.6;cursor:wait}.error{color:#a21b23;background:#fff0f0;border:1px solid #f2b4b4;padding:12px;border-radius:10px;margin:0}
    .nota{margin:22px 0;font-size:13px}.volver{color:#4b145b;font-weight:800;text-decoration:none}
  `]
})
export class AccesoClientePublico {
  private readonly router = inject(Router);
  clave = '';
  readonly cargando = signal(false);
  readonly error = signal('');

  async acceder(): Promise<void> {
    if (this.cargando()) return;
    this.error.set('');
    const valor = this.clave.trim();
    const token = valor.match(/(?:^|\/)seguimiento\/([0-9a-fA-F]{64})(?:[/?#]|$)/)?.[1] ?? valor;
    if (!/^[0-9a-f]{64}$/i.test(token)) {
      this.error.set('El código o enlace no tiene un formato válido.');
      return;
    }
    this.cargando.set(true);
    try {
      const respuesta = await fetch(`${API_URL}/pedidos/seguimiento/${token.toLowerCase()}`, { cache: 'no-store' });
      if (!respuesta.ok) throw new Error('No encontramos un pedido con este código privado.');
      const pedido: { canal?: string } = await respuesta.json();
      if (pedido.canal !== 'domicilio') throw new Error('Este acceso es exclusivamente para pedidos a domicilio.');
      await this.router.navigate(['/seguimiento', token.toLowerCase()]);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'No pudimos verificar el pedido.');
    } finally {
      this.cargando.set(false);
    }
  }
}
