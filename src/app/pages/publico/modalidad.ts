import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-modalidad-publico',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="pagina">
      <div class="panel">
        <a routerLink="/menu" class="logo" aria-label="Volver al menú">
          <img src="/Logo_PizzaTronics.png" alt="PizzaTronics" />
        </a>
        <span class="etiqueta">SABOR QUE CONECTA</span>
        <h1>¿Cómo quieres recibir tu pedido?</h1>
        <p class="descripcion">Tu carrito está listo. Elige cómo recibir tu pedido antes de pagar.</p>
        <div class="opciones">
          <a class="tarjeta" routerLink="/checkout" (click)="elegir('sucursal')">
            <span class="icono" aria-hidden="true">🏪</span>
            <h2>Recoger en sucursal</h2>
            <p>Recoge tu pedido en sucursal y consulta su estado con tu folio.</p>
            <span class="boton morado">Continuar al pago →</span>
          </a>
          <a class="tarjeta" routerLink="/checkout" (click)="elegir('domicilio')">
            <span class="icono" aria-hidden="true">🛵</span>
            <h2>Entrega a domicilio</h2>
            <p>Completa tu dirección en el siguiente paso. El seguimiento será privado.</p>
            <span class="boton naranja">Continuar al pago →</span>
          </a>
        </div>
        <nav class="accesos" aria-label="Consultas de pedidos">
          <a class="acceso" routerLink="/tablero">📺 Tablero de sucursal</a>
        </nav>
        <a class="volver" routerLink="/menu">← Volver al menú</a>
      </div>
    </main>
  `,
  styles: [`
    :host { display:block; min-height:100dvh; font-family:'Baloo 2',Arial,sans-serif; }
    * { box-sizing:border-box; }
    .pagina { min-height:100dvh; display:grid; place-items:center; padding:30px 16px; background:#fff8e7 url('/fondo-pizzatronics.png') center/cover no-repeat; }
    .panel { width:min(960px,100%); padding:clamp(22px,4vw,45px); background:rgba(255,253,248,.96); border:3px solid #f4c542; border-radius:28px; box-shadow:0 16px 48px rgba(75,20,91,.14); text-align:center; }
    .logo { display:inline-block; width:min(200px,48vw); }
    .logo img { display:block; width:100%; height:auto; }
    .etiqueta { display:block; color:#e84f18; font-size:12px; font-weight:800; letter-spacing:2px; }
    h1 { color:#4b145b; font-size:clamp(28px,4vw,44px); line-height:1.1; margin:14px 0 8px; }
    .descripcion { color:#795a48; margin:0 0 28px; }
    .opciones { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:20px; }
    .tarjeta { display:flex; flex-direction:column; align-items:center; padding:28px 22px; text-decoration:none; color:#351d28; border:2px solid #eedfc5; border-radius:22px; background:#fff; transition:transform .2s,box-shadow .2s,border-color .2s; }
    .tarjeta:hover { transform:translateY(-4px); box-shadow:0 10px 22px rgba(75,20,91,.12); border-color:#f4c542; }
    .tarjeta:focus-visible,.volver:focus-visible,.logo:focus-visible { outline:3px solid #7b2cbf; outline-offset:4px; }
    .icono { font-size:58px; }
    h2 { margin:12px 0 6px; color:#4b145b; font-size:clamp(20px,2.7vw,27px); }
    .tarjeta p { margin:0 0 24px; font-size:14px; line-height:1.5; color:#795a48; flex:1; }
    .boton { display:block; width:100%; padding:13px 12px; color:#fff; font-weight:800; border-radius:30px; }
    .morado { background:#4b145b; }
    .naranja { background:#e84f18; }
    .accesos { display:flex; flex-wrap:wrap; justify-content:center; gap:12px; margin-top:24px; }
    .acceso { display:inline-flex; justify-content:center; align-items:center; padding:11px 18px; border:2px solid #4b145b; border-radius:999px; background:#fff8e7; color:#4b145b; text-decoration:none; font-size:15px; font-weight:800; }
    .acceso:hover { background:#fff1c4; }
    .acceso:focus-visible { outline:3px solid #7b2cbf; outline-offset:3px; }
    .volver { display:inline-block; margin-top:25px; color:#4b145b; font-weight:800; text-decoration:none; }
    @media(max-width:650px) { .opciones { grid-template-columns:1fr; } .tarjeta { padding:18px; } .tarjeta p { margin-bottom:15px; } }
    @media(prefers-reduced-motion:reduce) { .tarjeta { transition:none; } }
  `]
})
export class ModalidadPublico {
  private readonly router = inject(Router);

  constructor() {
    try {
      const carrito = JSON.parse(localStorage.getItem('pizzatronics_carrito') || '[]');
      if (Array.isArray(carrito) && carrito.some(item => item && Number.isSafeInteger(item.id_producto) && item.id_producto > 0 && Number.isSafeInteger(item.cantidad) && item.cantidad > 0)) return;
    } catch {}
    void this.router.navigateByUrl('/menu');
  }

  elegir(tipo: 'sucursal' | 'domicilio'): void {
    try { sessionStorage.setItem('pizzatronics_modalidad', tipo); localStorage.removeItem('pizzatronics_modalidad'); } catch {}
  }
}
