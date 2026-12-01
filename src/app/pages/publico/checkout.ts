
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Productos } from '../../core/services/productos';
import { Pedidos } from '../../core/services/pedidos';

const MAX_PRODUCTOS_DISTINTOS = 10;
const MAX_UNIDADES_POR_PRODUCTO = 5;
const MAX_TOTAL_ARTICULOS = 20;

interface ItemCarrito {
  id_producto: number;
  cantidad: number;
}

interface DatosCliente {
  nombre: string;
  telefono: string;
  entrega: 'sucursal' | 'domicilio';
  calle: string;
  numero: string;
  colonia: string;
  ciudad: string;
  codigoPostal: string;
  referencias: string;
}

@Component({
  selector: 'app-checkout-publico',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="checkout-page" [class.delivery-checkout]="datos.entrega === 'domicilio'">
      <header class="topbar">
        <a routerLink="/menu" class="back-link">
          ← Volver al menú
        </a>

        <a routerLink="/" class="brand">
          <img
            src="/Logo_PizzaTronics.png"
            alt="PizzaTronics"
          />
        </a>

        <span class="demo-label">Finaliza tu pedido</span>
      </header>

      <main class="container">
        <section class="mode-banner" [class.delivery]="datos.entrega === 'domicilio'">
          <div class="mode-banner-content">
            <span class="mode-banner-icon">{{ datos.entrega === 'domicilio' ? '🛵' : '🏪' }}</span>
            <div class="mode-banner-copy">
              <strong>{{ datos.entrega === 'domicilio' ? 'Entrega a domicilio' : 'Recoger en sucursal' }}</strong>

            </div>
          </div>
          @if (!confirmado()) {
          <a routerLink="/modalidad" class="mode-banner-link">Cambiar modalidad</a>
          }
        </section>

        @if (confirmado()) {
          <div class="success-card">
            <div class="success-icon">✓</div>

            <h1>¡Pedido recibido!</h1>

            <p>{{ mensajeConfirmacion() }}</p>

            <div class="confirmation-details">
              <span>Folio de tu pedido</span>
              <strong>{{ referencia() }}</strong>
              <span>Total: {{ moneda(totalConfirmado()) }}</span>
            </div>



            @if (datos.entrega === 'domicilio' && tokenSeguimiento()) {
              <div class="access-credential">
                <strong>Tu código privado de seguimiento</strong>
                <p>Guarda este código para consultar tu pedido desde otro dispositivo.</p>
                <input type="text" [value]="tokenSeguimiento()" readonly aria-label="Código privado de seguimiento" (focus)="seleccionarCodigo($event)" />
                <button type="button" class="copy-code" (click)="copiarCodigo($event)">
                  {{ codigoCopiado() ? '✓ Código copiado' : '📋 Copiar código' }}
                </button>
                @if (errorCopia()) {
                  <small class="copy-error" role="status">{{ errorCopia() }}</small>
                }
                <a [routerLink]="['/seguimiento', tokenSeguimiento()]" class="primary-button">Seguir mi pedido</a>
              </div>
            }
            @if (datos.entrega === 'sucursal') {
              <div class="pickup-confirmation">
                <strong>🏪 Recoger en sucursal</strong>
                <p>Consulta el tablero de pedidos y busca tu folio cuando esté listo.</p>
                <a routerLink="/tablero" class="primary-button">Ver tablero de sucursal</a>
              </div>
            }

            <a routerLink="/menu" class="primary-button">
              Volver al menú
            </a>
          </div>
        } @else {
          <div class="page-heading">
            <span class="eyebrow">PIZZATRONICS / TU PEDIDO</span>
            <h1>¡Ya casi está listo!</h1>

            <p>
              {{ datos.entrega === 'domicilio'
                ? 'Indícanos dónde recibirás tu pedido.'
                : 'Confirma tus datos para recoger en sucursal.' }}
            </p>
          </div>

          <div class="checkout-grid">
            <form
              class="checkout-form"
              (ngSubmit)="confirmar()"
              novalidate
            >
              <section class="form-card">
                <div class="section-heading">
                  <span class="number">1</span>
                  <div>
                    <h2>Información personal</h2>
                    <p>¿A nombre de quién registramos el pedido?</p>
                  </div>
                </div>

                <div class="fields">
                  <label>
                    Nombre completo
                    <input
                      type="text"
                      name="nombre"
                      [ngModel]="datos.nombre"
                      (input)="datos.nombre = filtrarNombre($event)"
                      placeholder="Ej. Juan Pérez"
                      maxlength="60"
                      [attr.autocomplete]="datos.entrega === 'domicilio' ? 'off' : 'name'"
                      required
                    />
                  </label>

                  <label>
                    Teléfono de contacto
                    <input
                      type="tel"
                      name="telefono"
                      [(ngModel)]="datos.telefono"
                      placeholder="10 dígitos"
                      maxlength="10"
                      inputmode="numeric"
                      [attr.autocomplete]="datos.entrega === 'domicilio' ? 'off' : 'tel'"
                      required
                    />
                  </label>
                </div>

                @if (datos.entrega === 'sucursal') {
                <label class="remember">
                  <input
                    type="checkbox"
                    name="recordar"
                    [(ngModel)]="recordar"
                  />
                  <span>
                    Recordar mis datos en este dispositivo
                    para futuros pedidos.
                  </span>
                </label>
                }
              </section>

              <section class="form-card">
                <div class="section-heading">
                  <span class="number">2</span>
                  <div>
                    <h2>Entrega del pedido</h2>
                    <p>{{ datos.entrega === 'domicilio' ? 'Indícanos dónde recibirás tu pedido.' : 'Elegiste recoger tu pedido en sucursal.' }}</p>
                  </div>
                </div>
                @if (datos.entrega === 'domicilio') {
                  <div class="delivery-summary">
                    <strong>🛵 Entrega a domicilio</strong>
                    <span>Ingresa la dirección donde deseas recibirlo.</span>
                  </div>
                  <div class="address-fields">
                    <label>Calle<input name="calle" [(ngModel)]="datos.calle" maxlength="150" autocomplete="off" required /></label>
                    <label>Número<input name="numero" [(ngModel)]="datos.numero" maxlength="30" required /></label>
                    <label>Colonia<input name="colonia" [(ngModel)]="datos.colonia" maxlength="150" required /></label>
                    <label>Ciudad<input name="ciudad" [(ngModel)]="datos.ciudad" maxlength="150" autocomplete="off" required /></label>
                    <label>Código postal<input name="codigoPostal" [ngModel]="datos.codigoPostal" (ngModelChange)="datos.codigoPostal = filtrarDigitos($event, 5)" inputmode="numeric" maxlength="5" autocomplete="off" required /></label>
                    <label>Referencias (opcional)<input name="referencias" [(ngModel)]="datos.referencias" maxlength="300" /></label>
                  </div>
                } @else {
                  <div class="delivery-summary">
                    <strong>🏪 Recoger en sucursal</strong>
                    <span>Te avisaremos cuando tu pedido esté listo.</span>

                  </div>
                }
              </section>

              <section class="form-card">
                <div class="section-heading">
                  <span class="number">3</span>
                  <div>
                    <h2>Método de pago</h2>
                    <p>Completa los datos de la tarjeta.</p>
                  </div>
                </div>

                <div class="payment-layout">
                  <div class="choices">
                    <button
                      type="button"
                      class="choice"
                      [class.selected]="metodo === 'tarjeta'"
                      [attr.aria-pressed]="metodo === 'tarjeta'"
                    >
                      <span>💳</span>
                      <strong>Tarjeta</strong>
                      
                    </button>
                  </div>

                  @if (metodo === 'tarjeta') {
                    <div class="demo-card">
                      <div class="demo-card-top">
                        <strong>PizzaTronics</strong>
                        <small>TARJETA DE PRUEBA</small>
                      </div>
                      <div class="chip"></div>
                      <div class="card-number">
                        •••• •••• •••• ••••
                      </div>
                      <div class="demo-card-bottom">
                        <span>{{ titular.trim() || 'Nombre del titular' }}</span>
                        <span>{{ vencimiento || 'MM/AA' }}</span>
                      </div>
                    </div>
                  }
                </div>

                @if (metodo === 'tarjeta') {
                  <div class="fields">
                    <label class="full">
                      Nombre completo
                      <input
                        name="titular"
                        [ngModel]="titular"
                        (input)="titular = filtrarNombre($event)"
                        placeholder="Nombre completo"
                        maxlength="60"
                        autocomplete="off"
                        required
                      />
                    </label>

                    <label class="full">
                      Número de tarjeta
                      <input
                        name="tarjeta"
                        [ngModel]="numeroTarjeta"
                        (ngModelChange)="formatearTarjeta($event)"
                        placeholder="1234 5678 1234 5678"
                        maxlength="19"
                        inputmode="numeric"
                        autocomplete="off"
                        required
                      />
                    </label>

                    <label>
                      Vencimiento
                      <input
                        name="vencimiento"
                        [ngModel]="vencimiento"
                        (ngModelChange)="formatearVencimiento($event)"
                        placeholder="MM/AA"
                        maxlength="5"
                        inputmode="numeric"
                        autocomplete="off"
                        required
                      />
                    </label>

                    <label>
                      CVV
                      <input
                        name="cvv"
                        type="password"
                        [ngModel]="cvv"
                        (ngModelChange)="cvv = filtrarDigitos($event, 3)"
                        maxlength="3"
                        inputmode="numeric"
                        autocomplete="off"
                        required
                      />
                    </label>
                  </div>
                }
              </section>

              @if (error()) {
                <div class="error-message" role="alert">
                  {{ error() }}
                </div>
              }

              <button
                type="submit"
                class="primary-button confirm-button"
                [disabled]="servicio.cargando() || !!servicio.error() || !items().length || procesando()"
              >
                {{ procesando() ? 'Registrando pedido...' : 'Proceder a pagar' }}
              </button>

            </form>

            <aside class="summary-card">
              <h2>Tu pedido 🍕</h2>

              @if (servicio.cargando()) {
                <p>Cargando productos...</p>
              } @else if (servicio.error()) {
                <p>{{ servicio.error() }}</p>

                <button
                  type="button"
                  class="retry-button"
                  (click)="servicio.cargarDatos()"
                >
                  Reintentar
                </button>
              } @else {
                @for (item of items(); track item.producto.id_producto) {
                  <div class="summary-item">
                    <div class="item-image">
                      @if (item.producto.imagen) {
                        <img
                          [src]="item.producto.imagen"
                          [alt]="item.producto.nombre"
                        />
                      } @else {
                        🍕
                      }
                    </div>

                    <div class="item-info">
                      <strong>{{ item.producto.nombre }}</strong>
                      <small>Cantidad: {{ item.cantidad }}</small>
                    </div>

                    <strong class="item-price">
                      {{ moneda(item.subtotal) }}
                    </strong>
                  </div>
                } @empty {
                  <p class="empty-cart">
                    Tu carrito está vacío o sus productos
                    ya no están disponibles.
                  </p>

                  <a routerLink="/menu" class="back-link">
                    Regresar al menú
                  </a>
                }
              }

              <div class="totals">
                <div>
                  <span>Subtotal sin IVA</span>
                  <strong>{{ moneda(subtotal()) }}</strong>
                </div>

                <div>
                  <span>IVA incluido (16%)</span>
                  <strong>{{ moneda(iva()) }}</strong>
                </div>

                <div class="grand-total">
                  <span>Total</span>
                  <strong>{{ moneda(total()) }}</strong>
                </div>
              </div>

              <p class="summary-note">
                Los precios ya incluyen IVA. Sin cargo de envío.
              </p>
            </aside>
          </div>
        }
      </main>

      <footer class="checkout-footer">
        <a routerLink="/privacidad">Política de privacidad</a>
        <span>© PizzaTronics 2026</span>
      </footer>
    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Lilita+One&family=Baloo+2:wght@400;500;600;700;800&display=swap');

    :host {
      display: block;
      min-height: 100dvh;
      font-family: 'Baloo 2', Arial, sans-serif;
      color: #352334;
    }

    * {
      box-sizing: border-box;
    }

    button,
    input,
    textarea {
      font: inherit;
    }

    button {
      cursor: pointer;
    }

    .checkout-page {
      min-height: 100dvh;
      background: #FFF8E7;
    }

    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 15px;
      padding: 10px clamp(16px, 5vw, 70px);
      background: #FFF2C9;
      border-bottom: 4px solid #F4C542;
    }

    .brand img {
      display: block;
      width: 100px;
      height: 70px;
      object-fit: contain;
    }

    .back-link {
      color: #4B145B;
      font-weight: 800;
      text-decoration: none;
    }

    .demo-label {
      font-size: 13px;
      color: #795A48;
      font-weight: 700;
    }

    .container {
      max-width: 1200px;
      margin: auto;
      padding: 45px 24px 70px;
    }

    .mode-banner { display: flex; align-items: center; justify-content: space-between; gap: 14px; margin-bottom: 28px; }
    .mode-banner-content { flex: 1; display: flex; gap: 14px; align-items: center; padding: 14px 18px; background: #FFF3CF; border: 2px solid #E8D6B3; border-radius: 22px; }
    .mode-banner.delivery .mode-banner-content { background: #FFF0E8; border-color: #F2BF9E; }
    .mode-banner-icon { font-size: 24px; }
    .mode-banner-copy strong { display: block; color: #4B145B; font-size: 22px; font-weight: 800; }
    .mode-banner-copy p { margin: 2px 0 0; color: #6B5261; line-height: 1.4; }
    .mode-banner-link { flex-shrink: 0; border: 2px solid #4B145B; border-radius: 999px; padding: 12px 18px; background: #FFF; color: #4B145B; text-decoration: none; font-weight: 800; }

    .eyebrow {
      color: #D62828;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 2px;
    }

    h1,
    h2 {
      font-family: 'Lilita One', Arial, sans-serif;
      color: #4B145B;
      font-weight: 400;
    }

    .page-heading {
      margin-bottom: 32px;
    }

    .page-heading h1 {
      font-size: clamp(35px, 5vw, 54px);
      margin: 10px 0;
    }

    .page-heading p {
      color: #806B58;
      font-size: 17px;
      margin: 0;
    }

    .checkout-grid {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 350px;
      align-items: start;
      gap: 28px;
    }

    .checkout-form {
      display: flex;
      flex-direction: column;
      gap: 22px;
    }

    .form-card,
    .summary-card,
    .delivery-summary {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px 18px;
      padding: 18px;
      border-radius: 16px;
      background: #FFF8E7;
      border: 1px solid #EEDFC5;
      color: #4B145B;
    }
    .delivery-summary strong { font-weight: 800; }
    .delivery-summary span { color: #795A48; }
    .delivery-summary a { margin-left: auto; color: #4B145B; font-weight: 800; }

    .success-card {
      background: #FFFDF8;
      border: 2px solid #EEDFC5;
      border-radius: 22px;
      padding: clamp(20px, 3vw, 28px);
      box-shadow: 0 8px 24px rgba(75,20,91,.05);
    }

    .section-heading {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 22px;
    }

    .number {
      flex-shrink: 0;
      display: grid;
      place-items: center;
      width: 42px;
      height: 42px;
      border-radius: 50%;
      background: #4B145B;
      color: #F4C542;
      font-family: 'Lilita One', sans-serif;
      font-size: 22px;
    }

    .section-heading h2 {
      margin: 0;
      font-size: 27px;
    }

    .section-heading p {
      margin: 4px 0 0;
      font-size: 13px;
      color: #806B58;
    }

    .fields {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 18px;
    }

    .fields label {
      display: flex;
      flex-direction: column;
      gap: 7px;
      font-size: 14px;
      font-weight: 800;
      color: #4B145B;
    }

    .fields .full {
      grid-column: 1 / -1;
    }

    .fields input,
    .fields textarea {
      width: 100%;
      min-width: 0;
      padding: 13px 15px;
      background: white;
      color: #352334;
      border: 2px solid #E8D9BF;
      border-radius: 11px;
      outline: none;
      transition: border-color .2s;
    }

    .fields input:focus,
    .fields textarea:focus {
      border-color: #7B2CBF;
    }

    .remember {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      margin-top: 22px;
      font-size: 13px;
      color: #654B43;
      cursor: pointer;
    }

    .remember input {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
      margin-top: 3px;
      accent-color: #4B145B;
    }

    .payment-layout { display:grid; grid-template-columns: minmax(180px, 220px) minmax(0, 1fr); gap: 22px; align-items: stretch; margin-bottom: 18px; }
    .choices {
      display: grid;
      grid-template-columns: 1fr;
      gap: 14px;
      align-content: start;
    }

    .choice {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      gap: 4px;
      min-height: 172px;
      padding: 19px 10px;
      background: #FFFFFF;
      color: #4B145B;
      border: 2px solid #E8D9BF;
      border-radius: 15px;
      transition: transform .2s, background .2s;
    }

    .choice > span {
      font-size: 32px;
    }

    .choice strong {
      font-size: 16px;
    }

    .choice small {
      color: #806B58;
      font-size: 12px;
      text-align: center;
    }

    .choice.selected {
      border-color: #4B145B;
      background: #FFF0C8;
      box-shadow: inset 0 0 0 1px #4B145B;
    }

    .choice:hover {
      transform: translateY(-2px);
    }

    .address-fields {
      margin-top: 25px;
    }

    .demo-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 14px;
      width: 100%;
      min-height: 230px;
      margin: 0;
      padding: 26px 30px;
      border: 2px solid #F4C542;
      border-radius: 18px;
      color: white;
      background: linear-gradient(120deg, #4B145B, #822E85);
      box-shadow: 0 12px 24px rgba(75,20,91,.16);
    }

    .demo-card-top { display:flex; justify-content:space-between; gap:16px; align-items:flex-start; flex-wrap:wrap; }
    .demo-card strong {
      font-family: 'Lilita One', sans-serif;
      font-size: 24px;
      font-weight: 400;
    }

    .demo-card small {
      color: #FFE39A;
      letter-spacing: 1.5px;
    }

    .chip {
      width: 39px;
      height: 28px;
      margin-top: 18px;
      border-radius: 6px;
      background: linear-gradient(135deg, #F4C542, #FFE5A2);
    }

    .card-number {
      margin-top: auto;
      letter-spacing: 4px;
      font-size: clamp(22px, 2.6vw, 31px);
      font-weight: 700;
    }

    .demo-card-bottom {
      display:flex;
      justify-content:space-between;
      gap:18px;
      color:#F8ECCA;
      font-size:13px;
      font-weight:800;
      text-transform:uppercase;
      letter-spacing:1px;
    }

    .warning,
    .summary-note,
    .disclaimer {
      color: #806B58;
      font-size: 12px;
      line-height: 1.5;
    }

    .pickup-confirmation {
      display: grid;
      gap: 12px;
      margin-top: 22px;
      padding: 22px;
      border: 1px solid #E8D9BF;
      background: #FFF7DF;
      border-radius: 17px;
      text-align: center;
    }

    .pickup-confirmation strong { color: #4B145B; font-size: 20px; }
    .pickup-confirmation p { margin: 0; color: #795A48; }

    .cash-message {
      margin-top: 20px;
      padding: 18px;
      border-radius: 12px;
      background: #FFF1C4;
      color: #654515;
    }

    .error-message {
      padding: 15px 18px;
      border: 1px solid #EAADAD;
      border-radius: 12px;
      background: #FFF0EF;
      color: #A12020;
      font-weight: 700;
    }

    .primary-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 16px 25px;
      border: none;
      border-radius: 40px;
      background: #D62828;
      color: white;
      text-decoration: none;
      font-weight: 800;
      font-size: 17px;
      transition: transform .2s, background .2s;
    }

    .primary-button:hover:not(:disabled) {
      background: #AD2020;
      transform: translateY(-2px);
    }

    .primary-button:disabled {
      opacity: .5;
      cursor: not-allowed;
    }

    .disclaimer {
      margin: -12px 0 0;
      text-align: center;
    }

    .summary-card {
      position: sticky;
      top: 20px;
    }

    .summary-card h2 {
      font-size: 29px;
      margin: 0 0 20px;
    }

    .summary-item {
      display: flex;
      align-items: center;
      gap: 11px;
      padding: 14px 0;
      border-bottom: 1px solid #EEDFC5;
    }

    .item-image {
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      flex-shrink: 0;
      overflow: hidden;
      border-radius: 9px;
      background: #FFE9AC;
    }

    .item-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .item-info {
      display: flex;
      flex-direction: column;
      flex: 1;
      min-width: 0;
    }

    .item-info strong {
      color: #4B145B;
      font-size: 13px;
      line-height: 1.2;
    }

    .item-info small {
      color: #806B58;
      font-size: 11px;
    }

    .item-price {
      font-size: 13px;
      color: #D62828;
      white-space: nowrap;
    }

    .totals {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-top: 22px;
    }

    .totals > div {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      font-size: 14px;
      color: #806B58;
    }

    .totals .grand-total {
      padding-top: 18px;
      border-top: 2px dashed #E1C999;
      color: #4B145B;
      font-size: 22px;
      font-weight: 800;
    }

    .grand-total strong {
      color: #D62828;
    }

    .summary-note {
      margin: 20px 0 0;
    }

    .empty-cart {
      color: #806B58;
      line-height: 1.5;
    }

    .retry-button {
      padding: 10px 20px;
      background: #4B145B;
      color: white;
      border: none;
      border-radius: 30px;
    }

    .success-card {
      max-width: 650px;
      margin: 40px auto;
      text-align: center;
      border-color: #F4C542;
    }

    .success-icon {
      display: grid;
      place-items: center;
      width: 76px;
      height: 76px;
      margin: 0 auto 15px;
      border-radius: 50%;
      background: #E7F7E9;
      color: #238342;
      font-size: 45px;
    }

    .success-card h1 {
      font-size: clamp(34px, 5vw, 51px);
    }

    .success-card p {
      color: #806B58;
      line-height: 1.6;
    }

    .confirmation-details {
      display: flex;
      flex-direction: column;
      gap: 5px;
      margin: 25px 0;
      padding: 22px;
      border-radius: 15px;
      background: #FFF1C4;
      color: #4B145B;
    }

    .confirmation-details strong {
      font-size: 25px;
      overflow-wrap: anywhere;
    }

    .demo-notice {
      font-size: 13px;
    }

    .checkout-footer {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 15px;
      padding: 25px 5%;
      background: #FFF2C9;
      border-top: 3px solid #F4C542;
      color: #806B58;
      font-size: 13px;
    }

    .checkout-footer a {
      color: #4B145B;
      font-weight: 800;
      text-decoration: none;
    }

    @media (max-width: 900px) {
      .payment-layout { grid-template-columns: 1fr; }

      .mode-banner {
        flex-direction: column;
        align-items: stretch;
      }

      .mode-banner-link {
        text-align: center;
      }

      .mode-banner-copy strong {
        font-size: 20px;
      }

      .checkout-grid {
        grid-template-columns: 1fr;
      }

      .summary-card {
        position: static;
        order: -1;
      }
    }

    @media (max-width: 600px) {
      .topbar {
        padding: 10px 14px;
      }

      .brand img {
        width: 70px;
        height: 54px;
      }

      .demo-label {
        display: none;
      }

      .container {
        padding: 28px 15px 45px;
      }

      .fields {
        grid-template-columns: 1fr;
      }

      .fields .full {
        grid-column: auto;
      }

      .form-card,
      .summary-card {
        padding: 19px;
      }

      .section-heading h2 {
        font-size: 23px;
      }

      .card-number {
        font-size: 18px;
      }

      .checkout-footer {
        justify-content: center;
        text-align: center;
      }
    }

    .access-credential { margin: 22px auto; max-width: 620px; display: grid; gap: 10px; padding: 18px; background: #FFF4DA; border: 2px solid #F4C542; border-radius: 18px; }

    .delivery-checkout { background: linear-gradient(160deg,#fff9ed,#fff2e7 72%,#fff8ec); }
    .delivery-checkout .topbar { background: #fff0dc; }
    .delivery-checkout .container { max-width: 1240px; }
    .delivery-checkout .page-heading { padding: 8px 4px 0; }
    .delivery-checkout .page-heading h1 { color: #4b145b; }
    .delivery-checkout .checkout-grid { gap: 24px; }
    .delivery-checkout .form-card { background: #fffefb; border: 1px solid #f1dcc5; border-radius: 24px; padding: clamp(20px,3vw,30px); box-shadow: 0 8px 25px rgba(100,40,28,.045); }
    .delivery-checkout .form-card .number { background: #ea571e; color: white; }
    .delivery-checkout .delivery-summary { width: 100%; border: 1px solid #f4d6ba; background: #fff2e6; border-radius: 18px; padding: 18px; }
    .delivery-checkout .delivery-summary strong { font-size: 19px; }
    .delivery-checkout .delivery-summary span { line-height: 1.4; }
    .delivery-checkout .address-fields { display:grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 18px; width: 100%; margin-top: 22px; }
    .delivery-checkout .address-fields label { display:flex; flex-direction:column; gap: 8px; color:#4b145b; font-size: 14px; font-weight: 800; }
    .delivery-checkout .address-fields input { width:100%; min-width:0; border: 2px solid #eadac7; background:white; color:#352334; border-radius: 14px; padding: 15px 16px; font:inherit; outline:none; transition:border-color .2s,box-shadow .2s; }
    .delivery-checkout .address-fields input:focus { border-color:#e84f18; box-shadow: 0 0 0 3px rgba(232,79,24,.12); }
    .delivery-checkout .fields input:focus, .delivery-checkout .fields textarea:focus { border-color:#e84f18; box-shadow: 0 0 0 3px rgba(232,79,24,.1); }
    .delivery-checkout .summary-card { background:#fffdf8; border: 1px solid #f1dcc5; border-radius: 24px; box-shadow: 0 8px 24px rgba(100,40,28,.04); }
    .delivery-checkout .choice.selected { background:#fff1e4; border-color:#e84f18; box-shadow:inset 0 0 0 1px #e84f18; }
    .delivery-checkout .mode-banner.delivery .mode-banner-content { background:#fff0e6; border-color:#eeac83; }
    @media (max-width: 600px) { .delivery-checkout .address-fields { grid-template-columns:1fr; } }
    .access-credential strong { color: #4B145B; }
    .access-credential p { margin: 0; line-height: 1.4; }
    .access-credential input { width: 100%; padding: 11px; border: 1px solid #E9CDA5; border-radius: 9px; font-family: monospace; font-size: 13px; }
    .copy-code { display: block; width: 100%; margin: 10px 0; padding: 12px 18px; border: 2px solid #4B145B; border-radius: 14px; background: #FFF; color: #4B145B; font: inherit; font-weight: 800; cursor: pointer; }
    .copy-code:hover { background: #F7E8FA; }
    .copy-code:focus-visible { outline: 3px solid #E84F18; outline-offset: 3px; }
    .copy-error { display: block; color: #A42B36; margin: 8px 0; }

    @media (prefers-reduced-motion: reduce) {
      *,
      *::before,
      *::after {
        animation: none !important;
        transition: none !important;
      }
    }
    .checkout-grid, .checkout-form, .form-card, .summary-card { min-width: 0; }
    .form-card, .summary-card { display: block; }
    .form-card .fields, .payment-layout, .summary-item, .totals { width: 100%; min-width: 0; }
    .payment-layout { grid-template-columns: minmax(0, 1fr); }
    .choices .choice { flex-direction: row; justify-content: flex-start; min-height: 0; padding: 12px 16px; gap: 12px; width: 100%; flex-wrap: wrap; }
    .choices .choice > span { font-size: 24px; }
    .choices .choice small { margin-left: auto; }
    .demo-card { width: 100%; max-width: 480px; min-width: 0; min-height: 0; aspect-ratio: 1.65; margin: 0 auto; padding: clamp(16px, 3vw, 26px); overflow: hidden; }
    .demo-card-bottom { min-width: 0; align-items: center; }
    .demo-card-bottom span:first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .demo-card-bottom span:last-child { flex-shrink: 0; }
    .card-number { font-size: clamp(14px, 2.3vw, 25px); letter-spacing: 2px; overflow-wrap: anywhere; }
    .summary-card { overflow-wrap: anywhere; }
    .summary-item .item-price { flex-shrink: 0; }
    @media (max-width: 600px) { .demo-card { aspect-ratio: auto; min-height: 190px; } .choices .choice small { margin-left: 0; } }
  `]
})
export class CheckoutPublico {
  readonly servicio = inject(Productos);
  readonly pedidosService = inject(Pedidos);
  private readonly router = inject(Router);
  readonly procesando = signal(false);

  private readonly carritoKey = 'pizzatronics_carrito';
  private readonly seguimientoKey = 'pizzatronics_ultimo_seguimiento';
  private readonly datosKey = 'pizzatronics_datos_cliente';

  readonly carrito = signal<ItemCarrito[]>(this.leerCarrito());
  readonly error = signal('');
  readonly confirmado = signal(false);
  readonly referencia = signal('');
  readonly totalConfirmado = signal(0);
  readonly mensajeConfirmacion = signal('');
  readonly tokenSeguimiento = signal('');
  readonly codigoCopiado = signal(false);
  readonly errorCopia = signal('');

  datos: DatosCliente = {
    nombre: '',
    telefono: '',
    entrega: 'sucursal',
    calle: '',
    numero: '',
    colonia: '',
    ciudad: '',
    codigoPostal: '',
    referencias: ''
  };

  recordar = false;
  readonly metodo = 'tarjeta' as const;

  titular = '';
  numeroTarjeta = '';
  vencimiento = '';
  cvv = '';

  readonly items = computed(() =>
    this.carrito().flatMap(item => {
      const producto = this.servicio.productos().find(
        p => p.id_producto === item.id_producto && p.disponibilidad && p.disponible_para_venta === true
      );

      if (!producto) {
        return [];
      }

      return [{
        producto,
        cantidad: item.cantidad,
        subtotal: Math.round(
          producto.precio * item.cantidad * 100
        ) / 100
      }];
    })
  );

  readonly total = computed(() =>
    Math.round(
      this.items().reduce(
        (suma, item) => suma + item.subtotal,
        0
      ) * 100
    ) / 100
  );

  readonly subtotal = computed(() =>
    Math.round(this.total() / 1.16 * 100) / 100
  );

  readonly iva = computed(() =>
    Math.round(
      (this.total() - this.subtotal()) * 100
    ) / 100
  );

  constructor() {
    if (!this.carrito().length) {
      void this.router.navigateByUrl('/menu');
      return;
    }
    const modalidad = this.modalidadSeleccionada();
    if (modalidad) {
      this.datos.entrega = modalidad;
      if (modalidad === 'sucursal') {
        this.cargarDatosRecordados();
      }
    } else {
      void this.router.navigateByUrl('/modalidad');
    }
  }

  private modalidadSeleccionada(): 'sucursal' | 'domicilio' | null {
    try {
      const valor = sessionStorage.getItem('pizzatronics_modalidad');
      return valor === 'sucursal' || valor === 'domicilio' ? valor : null;
    } catch { return null; }
  }

  private leerCarrito(): ItemCarrito[] {
    if (typeof localStorage === 'undefined') {
      return [];
    }

    try {
      const datos: unknown = JSON.parse(
        localStorage.getItem(this.carritoKey) || '[]'
      );

      if (!Array.isArray(datos)) {
        return [];
      }

      return datos.filter(
        item =>
          item !== null &&
          typeof item === 'object' &&
          Number.isSafeInteger(item.id_producto) &&
          item.id_producto > 0 &&
          Number.isSafeInteger(item.cantidad) &&
          item.cantidad > 0 &&
          item.cantidad <= MAX_UNIDADES_POR_PRODUCTO
      );
    } catch {
      return [];
    }
  }

  private cargarDatosRecordados(): void {
    if (typeof localStorage === 'undefined') {
      return;
    }

    try {
      const guardado = localStorage.getItem(this.datosKey);

      if (!guardado) {
        return;
      }

      const datos = JSON.parse(guardado) as Partial<DatosCliente>;

      this.datos = {
        nombre: this.normalizarNombre(datos.nombre ?? ''),
        telefono: datos.telefono ?? '',
        entrega: this.modalidadSeleccionada() ?? 'sucursal',
        calle: '',
        numero: '',
        colonia: '',
        ciudad: '',
        codigoPostal: '',
        referencias: ''
      };

      this.recordar = true;
    } catch {
      return;
    }
  }

  private normalizarNombre(valor: string): string {
    return Array.from(valor.normalize('NFC').replace(/[^\p{L} ]/gu, '')).slice(0, 60).join('');
  }

  filtrarNombre(evento: Event): string {
    const campo = evento.target as HTMLInputElement;
    const limpio = this.normalizarNombre(campo.value);
    if (campo.value !== limpio) campo.value = limpio;
    return limpio;
  }

  filtrarDigitos(valor: string, maximo: number): string {
    return valor.replace(/\D/g, '').slice(0, maximo);
  }

  formatearTarjeta(valor: string): void {
    const digitos = this.filtrarDigitos(valor, 16);

    this.numeroTarjeta = digitos
      .replace(/(.{4})/g, '$1 ')
      .trim();
  }

  formatearVencimiento(valor: string): void {
    const digitos = this.filtrarDigitos(valor, 4);

    this.vencimiento = digitos.length > 2
      ? `${digitos.slice(0, 2)}/${digitos.slice(2)}`
      : digitos;
  }

  private validar(): string | null {
    if (this.servicio.cargando() || this.servicio.error()) {
      return 'No pudimos verificar los productos del carrito.';
    }

    if (this.items().length !== this.carrito().length) {
      return 'Hay productos que ya no están disponibles. Regresa al menú para revisar tu carrito.';
    }

    if (this.items().length === 0) {
      return 'Agrega productos antes de continuar.';
    }

    const totalArticulos = this.items().reduce((suma, item) => suma + item.cantidad, 0);
    if (this.items().length > MAX_PRODUCTOS_DISTINTOS || this.items().some(item => item.cantidad < 1 || item.cantidad > MAX_UNIDADES_POR_PRODUCTO) || totalArticulos > MAX_TOTAL_ARTICULOS || new Set(this.items().map(item => item.producto.id_producto)).size !== this.items().length) {
      return `El pedido permite como máximo ${MAX_PRODUCTOS_DISTINTOS} productos distintos, ${MAX_UNIDADES_POR_PRODUCTO} unidades por producto y ${MAX_TOTAL_ARTICULOS} artículos en total.`;
    }

    if (!/^[\p{L} ]{3,60}$/u.test(this.datos.nombre.trim())) {
      return 'Ingresa un nombre válido utilizando letras.';
    }

    if (!/^\d{10}$/.test(this.datos.telefono.trim())) {
      return 'El teléfono debe contener exactamente 10 dígitos.';
    }

    if (this.datos.entrega === 'domicilio') {
      if (!this.datos.calle.trim() || !this.datos.numero.trim() || !this.datos.colonia.trim() || !this.datos.ciudad.trim() || !/^\d{5}$/.test(this.datos.codigoPostal.trim())) {
        return 'Completa calle, número, colonia, ciudad y código postal de 5 dígitos.';
      }
    }

    if (this.metodo === 'tarjeta') {
      if (!/^[\p{L} ]{3,60}$/u.test(this.titular.trim())) {
        return 'Ingresa un nombre válido para el titular.';
      }

      if (!/^\d{16}$/.test(this.numeroTarjeta.replace(/\s/g, ''))) {
        return 'El número de tarjeta debe tener 16 dígitos.';
      }

      const fecha = /^(\d{2})\/(\d{2})$/.exec(this.vencimiento);

      if (!fecha) {
        return 'Utiliza el formato MM/AA en el vencimiento.';
      }

      const mes = Number(fecha[1]);
      const anio = 2000 + Number(fecha[2]);
      const hoy = new Date();

      if (
        mes < 1 ||
        mes > 12 ||
        anio < hoy.getFullYear() ||
        (
          anio === hoy.getFullYear() &&
          mes < hoy.getMonth() + 1
        )
      ) {
        return 'Ingresa una fecha de vencimiento válida.';
      }

      if (!/^\d{3}$/.test(this.cvv)) {
        return 'El CVV debe tener 3 dígitos.';
      }
    }

    return null;
  }

  async confirmar(): Promise<void> {
    if (this.procesando()) return;
    this.error.set('');
    const modalidad = this.modalidadSeleccionada();
    if (!modalidad || modalidad !== this.datos.entrega) {
      this.error.set('No se pudo comprobar la modalidad. Regresa a elegir sucursal o domicilio.');
      return;
    }
    const errorValidacion = this.validar();
    if (errorValidacion) {
      this.error.set(errorValidacion);
      return;
    }
    this.procesando.set(true);
    try {
      const confirmado = await this.pedidosService.crearRemoto({
        nombre: this.datos.nombre.trim(),
        telefono: this.datos.telefono.trim(),
        canal: modalidad,
        metodo_pago: this.metodo,
        direccion: {
          calle: this.datos.calle.trim(),
          numero: this.datos.numero.trim(),
          colonia: this.datos.colonia.trim(),
          ciudad: this.datos.ciudad.trim(),
          codigoPostal: this.datos.codigoPostal.trim(),
          referencias: this.datos.referencias.trim()
        },
        items: this.items().map(item => ({
          id_producto: item.producto.id_producto,
          cantidad: item.cantidad
        }))
      });
      this.totalConfirmado.set(confirmado.total);
      this.referencia.set(confirmado.folio);
      this.tokenSeguimiento.set(confirmado.seguimiento_token ?? '');
      if (confirmado.seguimiento_token) {
        try {
          if (this.datos.entrega === 'domicilio') {
            localStorage.setItem(this.seguimientoKey, confirmado.seguimiento_token);
            localStorage.setItem('pizzatronics_seguimiento_domicilio', confirmado.seguimiento_token);
          }
        } catch {}
      }
      this.mensajeConfirmacion.set('Recibimos tu pedido. Espera mientras caja confirma la disponibilidad de los ingredientes.');
      this.confirmado.set(true);
      this.carrito.set([]);
      this.titular = '';
      this.numeroTarjeta = '';
      this.vencimiento = '';
      this.cvv = '';
      try {
        if (modalidad === 'sucursal' && this.recordar) {
          localStorage.setItem(this.datosKey, JSON.stringify({
            nombre: this.datos.nombre,
            telefono: this.datos.telefono
          }));
        } else if (modalidad === 'sucursal') {
          localStorage.removeItem(this.datosKey);
        }
        localStorage.removeItem(this.carritoKey);
      } catch {}
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'No se pudo registrar el pedido.');
    } finally {
      this.procesando.set(false);
    }
  }

  async copiarCodigo(evento: Event): Promise<void> {
    const codigo = this.tokenSeguimiento();
    if (!codigo) return;
    this.errorCopia.set('');
    this.codigoCopiado.set(false);
    try {
      if (navigator.clipboard?.writeText && window.isSecureContext) {
        await navigator.clipboard.writeText(codigo);
      } else {
        const campo = (evento.currentTarget as HTMLElement).parentElement?.querySelector('input[readonly]') as HTMLInputElement | null;
        if (!campo) throw new Error('No se encontró el código para copiar.');
        campo.focus();
        campo.select();
        if (!document.execCommand('copy')) throw new Error('No fue posible copiar el código.');
        campo.setSelectionRange(0, 0);
      }
      this.codigoCopiado.set(true);
    } catch {
      this.errorCopia.set('No se pudo copiar automáticamente. Selecciona el código y cópialo manualmente.');
    }
  }

  seleccionarCodigo(evento: FocusEvent): void {
    (evento.target as HTMLInputElement).select();
  }

  moneda(valor: number): string {
    return valor.toLocaleString('es-MX', {
      style: 'currency',
      currency: 'MXN'
    });
  }
}
