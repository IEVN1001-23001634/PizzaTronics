
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Productos } from '../../core/services/productos';
import { Producto } from '../../models/producto';
import { TableroSucursal } from './tablero';

const MAX_PRODUCTOS_DISTINTOS = 10;
const MAX_UNIDADES_POR_PRODUCTO = 5;
const MAX_TOTAL_ARTICULOS = 20;

interface GrupoProducto {
  clave: string;
  nombre: string;
  variantes: Producto[];
}

interface ProductoCarrito {
  id_producto: number;
  cantidad: number;
}

@Component({
  selector: 'app-menu-publico',
  standalone: true,
  imports: [RouterLink, TableroSucursal],
  template: `
    <div class="menu-page">
      <header class="menu-header">
        <a routerLink="/" class="brand">
          <img
            src="/Logo_PizzaTronics.png"
            alt="PizzaTronics"
          />
          <span>Nuestro menú</span>
        </a>

        <div class="menu-actions">
            <a class="pedido-trigger" routerLink="/acceso-cliente">🔐 Acceso a mi pedido</a>
            <button type="button" class="board-trigger" (click)="tableroVisible.set(!tableroVisible())" [attr.aria-expanded]="tableroVisible()">
              {{ tableroVisible() ? '✕ Cerrar tablero' : '📺 Estado de pedidos' }}
            </button>
        <button
          type="button"
          class="cart-trigger"
          (click)="carritoVisible.set(true)"
          aria-label="Abrir carrito"
        >
          <span class="cart-symbol">🛒</span>
          <span>Mi carrito</span>

          @if (cantidadCarrito() > 0) {
            <span class="cart-count">
              {{ cantidadCarrito() }}
            </span>
          }
        </button>
        </div>
      </header>

      @if (tableroVisible()) {
        <div class="board-overlay" role="dialog" aria-modal="true" aria-label="Tablero de pedidos de sucursal">
          <div class="board-toolbar">
            <span>Tablero público · Solo pedidos para recoger</span>
            <button type="button" class="board-close" (click)="tableroVisible.set(false)">✕ Cerrar tablero</button>
          </div>
          <app-tablero-sucursal />
        </div>
      }

      <main class="menu-container">
        <section class="hero">
          <span class="hero-label">
            SABOR QUE CONECTA
          </span>

          <h1>¡Elige algo delicioso!</h1>

          <p>
            Descubre nuestras especialidades y arma
            tu pedido a tu gusto.
          </p>

          <div class="hero-decoration">★</div>
        </section>

        <section class="catalog-section">
          <div class="catalog-heading">
            <div>
              <span class="section-label">PIZZATRONICS</span>
              <h2>Nuestro menú</h2>
            </div>

            <span class="results">
              {{ catalogo().length }} productos
            </span>
          </div>

          <div class="search-container">
            <span>⌕</span>

            <input
              type="search"
              placeholder="Buscar pizzas, hamburguesas, bebidas..."
              aria-label="Buscar productos"
              [value]="busqueda()"
              (input)="buscar($event)"
            />
          </div>

          <div class="categories">
            <button
              type="button"
              [class.active]="categoria() === 0"
              (click)="categoria.set(0)"
            >
              Todos
            </button>

            @for (cat of servicio.categorias; track cat.id_categoria) {
              <button
                type="button"
                [class.active]="categoria() === cat.id_categoria"
                (click)="categoria.set(cat.id_categoria)"
              >
                {{ cat.nombre }}
              </button>
            }
          </div>

          @if (servicio.cargando()) {
            <div class="catalog-message">
              <span class="loading-icon">🍕</span>
              <h3>Preparando nuestro menú...</h3>
              <p>Estamos consultando los productos disponibles.</p>
            </div>
          } @else if (servicio.error()) {
            <div class="catalog-message">
              <h3>No pudimos cargar el menú</h3>
              <p>{{ servicio.error() }}</p>

              <button
                type="button"
                class="retry-button"
                (click)="servicio.cargarDatos()"
              >
                Reintentar
              </button>
            </div>
          } @else {
            <p role="status">Máximo 10 productos distintos, 5 unidades por producto y 20 artículos en total por pedido.</p>
            <div class="products-grid">
              @for (grupo of catalogo(); track grupo.clave) {
                @let producto = varianteSeleccionada(grupo);
                <article class="product-card" [class.sold-out]="!disponible(producto)">
                  <div class="product-image">
                    @if (producto.imagen) {
                      <img
                        [src]="producto.imagen"
                        [alt]="producto.nombre"
                        loading="lazy"
                      />
                    } @else {
                      <span class="placeholder">🍕</span>
                    }

                    <span class="category-badge">
                      {{ servicio.nombreCategoria(producto.id_categoria) }}
                    </span>
                    @if (!disponible(producto)) {
                      <span class="sold-out-badge">Producto no disponible</span>
                    }
                  </div>

                  <div class="product-info">
                    <h3>{{ grupo.nombre }}</h3>
                    @if (grupo.variantes.length > 1) {
                      <div class="size-options" aria-label="Tamaño de pizza">
                        @for (variante of grupo.variantes; track variante.id_producto) {
                          <button type="button" [class.active]="variante.id_producto === producto.id_producto" [attr.aria-pressed]="variante.id_producto === producto.id_producto" (click)="elegirVariante(grupo.clave, variante.id_producto)">{{ nombreTamano(variante) }}</button>
                        }
                      </div>
                    }
                    <p>{{ producto.descripcion }}</p>

                    @if (!disponible(producto)) {
                      <p class="sold-out-message">Producto no disponible</p>
                    }

                    <div class="product-bottom">
                      <strong>
                        {{ moneda(producto.precio) }}
                      </strong>

                      <button
                        type="button"
                        class="add-button"
                        [disabled]="!puedeAgregar(producto)"
                        (click)="agregar(producto)"
                        [attr.aria-label]="disponible(producto) ? 'Agregar ' + producto.nombre : 'Producto no disponible: ' + producto.nombre"
                      >
                        @if (puedeAgregar(producto)) {
                          <span>+</span>
                          Agregar
                        } @else if (disponible(producto)) {
                          Límite alcanzado
                        } @else {
                          No disponible
                        }
                      </button>
                    </div>
                  </div>
                </article>
              } @empty {
                <div class="catalog-message empty">
                  <span>🍕</span>
                  <h3>No encontramos productos</h3>

                  <p>
                    Prueba con otra búsqueda o categoría.
                  </p>
                </div>
              }
            </div>
          }
        </section>
      </main>

      <footer class="menu-footer">
        <a routerLink="/">Volver al inicio</a>

        <span>
          © PizzaTronics 2026
        </span>
      </footer>

      @if (cantidadCarrito() > 0 && !carritoVisible()) {
        <button
          type="button"
          class="floating-cart"
          (click)="carritoVisible.set(true)"
        >
          <span>🛒 Ver carrito</span>

          <strong>
            {{ moneda(totalCarrito()) }}
          </strong>
        </button>
      }

      @if (carritoVisible()) {
        <div
          class="cart-backdrop"
          (click)="carritoVisible.set(false)"
        ></div>

        <aside
          class="cart-panel"
          role="dialog"
          aria-modal="true"
          aria-label="Carrito de compras"
        >
          <div class="cart-header">
            <div>
              <span class="section-label">TU SELECCIÓN</span>
              <h2>Mi carrito 🛒</h2>
            </div>

            <button
              type="button"
              class="close-cart"
              (click)="carritoVisible.set(false)"
              aria-label="Cerrar carrito"
            >
              ×
            </button>
          </div>

          <div class="cart-items">
            @for (item of detallesCarrito(); track item.producto.id_producto) {
              <div class="cart-item">
                <div class="cart-item-image">
                  @if (item.producto.imagen) {
                    <img
                      [src]="item.producto.imagen"
                      [alt]="item.producto.nombre"
                    />
                  } @else {
                    🍕
                  }
                </div>

                <div class="cart-item-info">
                  <strong>
                    {{ item.producto.nombre }}
                  </strong>

                  <small>
                    {{ moneda(item.producto.precio) }}
                  </small>

                  <div class="quantity-controls">
                    <button
                      type="button"
                      (click)="cambiarCantidad(item.producto.id_producto, -1)"
                      aria-label="Disminuir cantidad"
                    >
                      −
                    </button>

                    <span>{{ item.cantidad }}</span>

                    <button
                      type="button"
                      [disabled]="item.cantidad >= maxUnidadesPorProducto || cantidadCarrito() >= maximoTotalArticulos"
                      (click)="cambiarCantidad(item.producto.id_producto, 1)"
                      aria-label="Aumentar cantidad"
                    >
                      +
                    </button>
                  </div>
                </div>

                <strong class="item-total">
                  {{ moneda(item.subtotal) }}
                </strong>
              </div>
            } @empty {
              <div class="cart-empty">
                <span>🍕</span>

                <h3>Tu carrito está vacío</h3>

                <p>
                  Agrega algo delicioso desde nuestro menú.
                </p>
              </div>
            }
          </div>

          <div class="cart-summary">
            <div class="summary-row">
              <span>Productos</span>
              <strong>{{ cantidadCarrito() }}</strong>
            </div>

            <div class="summary-row">
              <span>Subtotal sin IVA</span>
              <strong>{{ moneda(subtotalCarrito()) }}</strong>
            </div>

            <div class="summary-row">
              <span>IVA incluido (16%)</span>
              <strong>{{ moneda(ivaCarrito()) }}</strong>
            </div>

            <div class="summary-row total-row">
              <span>Total</span>
              <strong>{{ moneda(totalCarrito()) }}</strong>
            </div>

            <small>
              Los precios incluyen IVA.
              El costo de entrega, si aplica,
              se determinará al finalizar el pedido.
            </small>

            @if (
              cantidadCarrito() > 0 &&
              !servicio.cargando() &&
              !servicio.error()
            ) {
              <a
                routerLink="/modalidad"
                class="checkout-button"
                (click)="carritoVisible.set(false)"
              >
                Finalizar pedido →
              </a>
            } @else {
              <button
                type="button"
                class="checkout-button"
                disabled
              >
                Finalizar pedido
              </button>
            }

            <p class="checkout-note">
              Elegirás cómo recibir tu pedido antes de pagar.
            </p>

            <button
              type="button"
              class="continue-button"
              (click)="carritoVisible.set(false)"
            >
              Seguir comprando
            </button>
          </div>
        </aside>
      }
    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Lilita+One&family=Baloo+2:wght@400;500;600;700;800&display=swap');

    :host {
      display: block;
      min-height: 100dvh;
      font-family: 'Baloo 2', Arial, sans-serif;
      color: #351D28;
    }

    * {
      box-sizing: border-box;
    }

    button,
    input {
      font: inherit;
    }

    button {
      cursor: pointer;
    }

    .menu-page {
      min-height: 100dvh;
      background: #FFF8E7;
      padding-bottom: 65px;
    }

    .menu-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
      padding: 12px clamp(18px, 5vw, 75px);
      background: #FFF3CF;
      border-bottom: 4px solid #F4C542;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 14px;
      color: #4B145B;
      text-decoration: none;
      font-family: 'Lilita One', sans-serif;
      font-size: clamp(20px, 3vw, 27px);
    }

    .brand img {
      width: 90px;
      height: 70px;
      object-fit: contain;
    }

    .menu-actions { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; justify-content: flex-end; }
    .board-trigger { padding: 11px 16px; border: 2px solid #4B145B; border-radius: 30px; background: #FFF; color: #4B145B; font-weight: 800; cursor: pointer; }
    .board-trigger:hover { background: #FFF2CA; }
    .board-overlay { position: fixed; inset: 0; z-index: 9999; background: #FFF8E7; overflow-y: auto; }
    .board-toolbar { position: sticky; top: 0; z-index: 10000; display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px clamp(16px, 4vw, 64px); background: #FFF3CF; border-bottom: 2px solid #F4C542; color: #4B145B; font-weight: 800; }
    .board-close { flex: 0 0 auto; position: static; background: #4B145B; color: white; padding: 11px 18px; border: none; border-radius: 24px; cursor: pointer; font-weight: 800; box-shadow: 0 4px 15px #0002; }
    .pedido-trigger { display: inline-flex; align-items: center; justify-content: center; padding: 11px 16px; border: 2px solid #4B145B; border-radius: 30px; background: #FFF0E8; color: #4B145B; font-weight: 800; text-decoration: none; }
    @media(max-width: 600px) { .board-toolbar { flex-direction: column; align-items: stretch; text-align: center; } }
    .cart-trigger {
      display: flex;
      align-items: center;
      gap: 10px;
      position: relative;
      border: 2px solid #4B145B;
      border-radius: 40px;
      padding: 10px 20px;
      color: #4B145B;
      background: white;
      font-weight: 800;
      transition:
        transform .2s,
        background .2s;
    }

    .cart-trigger:hover {
      transform: translateY(-2px);
      background: #FFF2CA;
    }

    .cart-symbol {
      font-size: 22px;
    }

    .cart-count {
      display: grid;
      place-items: center;
      min-width: 23px;
      height: 23px;
      padding: 0 5px;
      background: #D62828;
      color: white;
      border-radius: 50%;
      font-size: 12px;
    }

    .mode-banner {
      max-width: 1250px;
      margin: 22px auto 0;
      padding: 0 clamp(16px, 4vw, 40px);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    .mode-banner-content {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 14px 18px;
      border-radius: 24px;
      border: 2px solid #E8D6B3;
      background: #FFF3CF;
      box-shadow: 0 6px 0 rgba(75, 20, 91, .08);
    }

    .mode-banner.delivery .mode-banner-content {
      background: #FFF0E8;
      border-color: #F2BF9E;
    }

    .mode-banner-icon {
      display: grid;
      place-items: center;
      width: 46px;
      height: 46px;
      border-radius: 16px;
      background: rgba(255, 255, 255, .72);
      font-size: 24px;
      flex-shrink: 0;
    }

    .mode-banner-copy {
      display: grid;
      gap: 2px;
    }

    .mode-banner-copy strong {
      color: #4B145B;
      font-size: 24px;
      line-height: 1.1;
      font-family: 'Lilita One', sans-serif;
      font-weight: 400;
    }

    .mode-banner-copy p {
      margin: 0;
      color: #6B5261;
      font-weight: 700;
      line-height: 1.35;
    }

    .mode-banner-link {
      flex-shrink: 0;
      text-decoration: none;
      color: #4B145B;
      font-weight: 800;
      border: 2px solid #4B145B;
      border-radius: 999px;
      padding: 12px 18px;
      background: white;
    }

    .menu-container {
      max-width: 1250px;
      margin: auto;
      padding: 24px clamp(16px, 4vw, 40px) 70px;
    }

    .hero {
      position: relative;
      overflow: hidden;
      padding: clamp(30px, 5vw, 60px);
      background:
        radial-gradient(
          circle at 85% 20%,
          rgba(244, 197, 66, .3),
          transparent 40%
        ),
        linear-gradient(
          120deg,
          #4B145B,
          #702878
        );
      color: white;
      border: 4px solid #F4C542;
      border-radius: 26px;
      box-shadow: 0 10px 0 rgba(75, 20, 91, .12);
    }

    .hero-label {
      color: #F4C542;
      font-size: 12px;
      letter-spacing: 2px;
      font-weight: 800;
    }

    .hero h1 {
      font-family: 'Lilita One', sans-serif;
      font-size: clamp(35px, 5vw, 60px);
      font-weight: 400;
      margin: 12px 0;
      color: #FFF8E7;
      position: relative;
      z-index: 1;
    }

    .hero p {
      font-size: clamp(15px, 2vw, 19px);
      max-width: 550px;
      line-height: 1.5;
      margin: 0;
      position: relative;
      z-index: 1;
    }

    .hero-decoration {
      position: absolute;
      right: 8%;
      top: 0;
      font-size: clamp(120px, 20vw, 230px);
      color: rgba(244, 197, 66, .14);
      transform: rotate(-15deg);
      pointer-events: none;
    }

    .catalog-section {
      margin-top: 55px;
    }

    .catalog-heading {
      display: flex;
      justify-content: space-between;
      align-items: end;
      gap: 20px;
      margin-bottom: 24px;
    }

    .section-label {
      display: block;
      font-size: 11px;
      letter-spacing: 2px;
      color: #B34B25;
      font-weight: 800;
    }

    .catalog-heading h2,
    .cart-header h2 {
      font-family: 'Lilita One', sans-serif;
      font-size: clamp(29px, 4vw, 39px);
      color: #4B145B;
      font-weight: 400;
      margin: 5px 0 0;
    }

    .results {
      color: #836B5A;
      font-size: 14px;
    }

    .search-container {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 0 20px;
      background: white;
      border: 2px solid #E8D6B7;
      border-radius: 14px;
      transition: border-color .2s;
    }

    .search-container:focus-within {
      border-color: #7B2CBF;
    }

    .search-container span {
      font-size: 27px;
      color: #7B2CBF;
    }

    .search-container input {
      width: 100%;
      border: none;
      outline: none;
      background: transparent;
      padding: 16px 0;
      color: #351D28;
    }

    .categories {
      display: flex;
      gap: 10px;
      overflow-x: auto;
      padding: 25px 0 30px;
      scrollbar-width: thin;
    }

    .categories button {
      flex-shrink: 0;
      padding: 9px 21px;
      background: white;
      color: #4B145B;
      border: 2px solid #E8D6B7;
      border-radius: 40px;
      font-weight: 800;
      transition: all .2s ease;
    }

    .categories button:hover {
      border-color: #7B2CBF;
    }

    .categories button.active {
      background: #4B145B;
      border-color: #4B145B;
      color: white;
    }

    .products-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 25px;
    }

    .product-card {
      background: #FFFDF8;
      border: 2px solid #EEDFC5;
      border-radius: 20px;
      overflow: hidden;
      transition:
        transform .25s ease,
        box-shadow .25s ease,
        border-color .25s ease;
    }

    .product-card.sold-out { opacity: .75; }
    .product-card.sold-out:hover { transform: none; box-shadow: none; border-color: #EEDFC5; }
    .product-card.sold-out .product-image img { filter: grayscale(.55); }
    .sold-out-badge { position: absolute; right: 12px; bottom: 12px; background: #4B145B; color: #fff; padding: 8px 12px; border-radius: 20px; font-size: 12px; font-weight: 800; }
    .product-info p.sold-out-message { color: #A82C2C; font-weight: 800; min-height: 0; margin-top: 12px; }
    .add-button:disabled { background: #B6ACB5; color: #332C33; cursor: not-allowed; transform: none; }
    .product-card:hover {
      transform: translateY(-6px);
      box-shadow: 0 12px 30px rgba(75, 20, 91, .12);
      border-color: #F4C542;
    }

    .product-image {
      position: relative;
      height: 210px;
      display: flex;
      justify-content: center;
      align-items: center;
      background:
        radial-gradient(circle, #FFF4C7, #F7E2AD);
      overflow: hidden;
    }

    .product-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform .35s ease;
    }

    .product-card:hover .product-image img {
      transform: scale(1.05);
    }

    .placeholder {
      font-size: 85px;
    }

    .category-badge {
      position: absolute;
      top: 12px;
      left: 12px;
      background: #4B145B;
      color: white;
      border-radius: 30px;
      padding: 5px 13px;
      font-size: 12px;
      font-weight: 700;
    }

    .product-info {
      padding: 22px;
    }

    .product-info h3 {
      font-family: 'Lilita One', sans-serif;
      color: #4B145B;
      font-weight: 400;
      font-size: 25px;
      margin: 0 0 8px;
    }

    .product-info p {
      font-size: 14px;
      line-height: 1.5;
      color: #7C6555;
      min-height: 44px;
      margin: 0;
    }

    .size-options { display:flex; flex-wrap:wrap; gap:6px; margin:12px 0; }
    .size-options button { border:1px solid #E8D6B7; border-radius:18px; padding:6px 10px; color:#4B145B; background:white; font-weight:800; font-size:12px; }
    .size-options button.active { background:#4B145B; color:white; border-color:#4B145B; }
    .product-bottom {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 22px;
    }

    .product-bottom strong {
      color: #D62828;
      font-size: 23px;
      font-weight: 800;
    }

    .add-button {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      background: #D62828;
      color: white;
      border: none;
      padding: 10px 17px;
      border-radius: 30px;
      font-weight: 800;
      transition:
        transform .2s,
        background .2s;
    }

    .add-button span {
      font-size: 22px;
      line-height: .7;
    }

    .add-button:hover {
      transform: scale(1.04);
      background: #AE2020;
    }

    .catalog-message {
      padding: 60px 20px;
      text-align: center;
      grid-column: 1 / -1;
      color: #7C6555;
    }

    .catalog-message h3 {
      font-family: 'Lilita One', sans-serif;
      color: #4B145B;
      font-size: 26px;
    }

    .loading-icon,
    .catalog-message.empty span {
      font-size: 60px;
    }

    .retry-button {
      background: #D62828;
      color: white;
      border: none;
      padding: 10px 24px;
      border-radius: 30px;
    }

    .menu-footer {
      display: flex;
      justify-content: space-between;
      gap: 20px;
      flex-wrap: wrap;
      padding: 25px clamp(18px, 5vw, 75px);
      border-top: 4px solid #F4C542;
      background: #FFF3CF;
      color: #806A59;
      font-size: 13px;
    }

    .menu-footer a {
      text-decoration: none;
      color: #4B145B;
      font-weight: 800;
    }

    .floating-cart {
      position: fixed;
      right: 24px;
      bottom: 22px;
      z-index: 5;
      display: flex;
      align-items: center;
      gap: 20px;
      padding: 15px 22px;
      background: #4B145B;
      border: 2px solid #F4C542;
      color: white;
      border-radius: 50px;
      box-shadow: 0 8px 25px rgba(0, 0, 0, .2);
      font-weight: 800;
    }

    .cart-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(21, 10, 24, .55);
      z-index: 10;
    }

    .cart-panel {
      position: fixed;
      right: 0;
      top: 0;
      bottom: 0;
      width: min(430px, 100%);
      z-index: 11;
      background: #FFF8E7;
      display: flex;
      flex-direction: column;
      box-shadow: -15px 0 50px rgba(0, 0, 0, .2);
      animation: slideCart .3s ease;
    }

    .cart-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
      padding: 25px;
      border-bottom: 2px solid #EEDFC5;
    }

    .close-cart {
      width: 38px;
      height: 38px;
      background: #F2E3D1;
      color: #4B145B;
      border: none;
      border-radius: 50%;
      font-size: 27px;
    }

    .cart-items {
      flex: 1;
      overflow-y: auto;
      padding: 20px;
    }

    .cart-item {
      display: flex;
      align-items: center;
      gap: 13px;
      padding: 18px 0;
      border-bottom: 1px solid #E9D8BD;
    }

    .cart-item-image {
      width: 65px;
      height: 65px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      border-radius: 12px;
      background: #FFE8AC;
      font-size: 35px;
      overflow: hidden;
    }

    .cart-item-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .cart-item-info {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }

    .cart-item-info strong {
      color: #4B145B;
      line-height: 1.2;
    }

    .cart-item-info small {
      color: #846D5B;
    }

    .quantity-controls {
      display: flex;
      align-items: center;
      gap: 13px;
      margin-top: 8px;
    }

    .quantity-controls button {
      width: 28px;
      height: 28px;
      border: none;
      border-radius: 50%;
      background: #4B145B;
      color: white;
      font-size: 18px;
      line-height: 1;
    }

    .item-total {
      font-size: 14px;
      color: #D62828;
      white-space: nowrap;
    }

    .cart-empty {
      padding: 65px 15px;
      text-align: center;
      color: #846D5B;
    }

    .cart-empty span {
      font-size: 70px;
    }

    .cart-empty h3 {
      font-family: 'Lilita One', sans-serif;
      font-size: 25px;
      color: #4B145B;
    }

    .cart-summary {
      border-top: 3px solid #F4C542;
      padding: 24px;
      background: #FFF3CF;
      max-height: 48dvh;
      overflow-y: auto;
      flex-shrink: 0;
    }

    .summary-row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 10px;
    }

    .total-row {
      font-size: 23px;
      font-weight: 800;
      color: #4B145B;
      padding-top: 12px;
      border-top: 2px dashed #D6B980;
    }

    .cart-summary small {
      display: block;
      color: #846D5B;
      line-height: 1.4;
    }

    .checkout-button {
      display: block;
      width: 100%;
      padding: 15px;
      margin-top: 20px;
      border: none;
      border-radius: 40px;
      background: #D62828;
      color: white;
      font-weight: 800;
      text-align: center;
      text-decoration: none;
      transition:
        background .2s ease,
        transform .2s ease;
    }

    .checkout-button:hover:not(:disabled) {
      background: #AE2020;
      transform: translateY(-2px);
    }

    .checkout-button:disabled {
      opacity: .55;
      cursor: not-allowed;
    }

    .checkout-note {
      font-size: 12px;
      text-align: center;
      color: #846D5B;
      margin: 12px 0;
    }

    .continue-button {
      display: block;
      width: 100%;
      border: 2px solid #4B145B;
      background: transparent;
      color: #4B145B;
      border-radius: 40px;
      padding: 11px;
      font-weight: 800;
      transition: background .2s ease;
    }

    .continue-button:hover {
      background: #F6E4BE;
    }

    @keyframes slideCart {
      from {
        transform: translateX(100%);
      }

      to {
        transform: translateX(0);
      }
    }

    @media (max-width: 900px) {
      .products-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 600px) {
      .menu-header {
        padding: 10px 15px;
      }

      .brand img {
        width: 65px;
        height: 55px;
      }

      .brand span {
        font-size: 19px;
      }

      .cart-trigger {
        padding: 9px 12px;
      }

      .cart-trigger > span:nth-child(2) {
        display: none;
      }

      .menu-container {
        padding: 20px 16px 60px;
      }

      .hero {
        padding: 30px 22px;
        border-radius: 18px;
      }

      .catalog-section {
        margin-top: 35px;
      }

      .products-grid {
        grid-template-columns: 1fr;
        gap: 18px;
      }

      .product-image {
        height: 205px;
      }

      .product-info {
        padding: 20px;
      }

      .catalog-heading {
        align-items: center;
      }

      .floating-cart {
        left: 15px;
        right: 15px;
        bottom: 15px;
        justify-content: space-between;
      }

      .cart-panel {
        width: 100%;
      }

      .cart-header {
        padding: 18px;
      }

      .cart-items {
        padding: 14px;
      }

      .cart-summary {
        padding: 17px;
      }

      .menu-footer {
        padding: 25px 20px 80px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      *,
      *::before,
      *::after {
        animation: none !important;
        transition: none !important;
      }
    }
  `]
})
export class MenuPublico {
  readonly tableroVisible = signal(false);
  readonly servicio = inject(Productos);

  readonly categoria = signal(0);
  readonly busqueda = signal('');
  readonly carritoVisible = signal(false);

  private readonly storageKey = 'pizzatronics_carrito';

  private readonly carrito = signal<ProductoCarrito[]>(
    this.cargarCarrito()
  );

  readonly seleccionTamanos = signal<Record<string, number>>({});

  nombreTamano(producto: Producto): string {
    return producto.nombre.match(/ \((Chica|Mediana|Grande|Familiar)\)$/)?.[1] ?? 'Regular';
  }

  elegirVariante(clave: string, id: number): void {
    this.seleccionTamanos.update(actual => ({ ...actual, [clave]: id }));
  }

  varianteSeleccionada(grupo: GrupoProducto): Producto {
    return grupo.variantes.find(p => p.id_producto === this.seleccionTamanos()[grupo.clave])
      ?? grupo.variantes.find(p => this.nombreTamano(p) === 'Mediana' && this.disponible(p))
      ?? grupo.variantes.find(p => this.disponible(p))
      ?? grupo.variantes[0]!;
  }

  readonly catalogo = computed(() => {
    const texto = this.busqueda().trim().toLocaleLowerCase('es');
    const categoria = this.categoria();
    const grupos = new Map<string, GrupoProducto>();
    const orden = ['Chica', 'Mediana', 'Grande', 'Familiar'];
    for (const producto of this.servicio.productos()) {
      if (categoria !== 0 && producto.id_categoria !== categoria) continue;
      const conTamano = producto.id_categoria === 1 && this.nombreTamano(producto) !== 'Regular';
      const nombre = conTamano ? producto.nombre.replace(/ \((Chica|Mediana|Grande|Familiar)\)$/, '') : producto.nombre;
      const clave = conTamano ? `pizza:${nombre}` : `producto:${producto.id_producto}`;
      const grupo = grupos.get(clave) ?? { clave, nombre, variantes: [] };
      grupo.variantes.push(producto);
      grupos.set(clave, grupo);
    }
    return [...grupos.values()].filter(grupo => grupo.variantes.some(p =>
      p.nombre.toLocaleLowerCase('es').includes(texto) || p.descripcion.toLocaleLowerCase('es').includes(texto)
    )).map(grupo => ({ ...grupo, variantes: grupo.variantes.sort((a,b) => orden.indexOf(this.nombreTamano(a)) - orden.indexOf(this.nombreTamano(b))) }));
  });

  readonly detallesCarrito = computed(() => {
    const productos = this.servicio.productos();

    return this.carrito().flatMap(item => {
      const producto = productos.find(
        p =>
          p.id_producto === item.id_producto &&
          this.disponible(p)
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
    });
  });

  readonly cantidadCarrito = computed(() =>
    this.detallesCarrito().reduce(
      (total, item) => total + item.cantidad,
      0
    )
  );

  readonly totalCarrito = computed(() =>
    Math.round(
      this.detallesCarrito().reduce(
        (total, item) => total + item.subtotal,
        0
      ) * 100
    ) / 100
  );

  readonly subtotalCarrito = computed(() =>
    Math.round(
      (this.totalCarrito() / 1.16) * 100
    ) / 100
  );

  readonly ivaCarrito = computed(() =>
    Math.round(
      (this.totalCarrito() - this.subtotalCarrito()) * 100
    ) / 100
  );

  buscar(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    this.busqueda.set(input.value);
  }

  private cargarCarrito(): ProductoCarrito[] {
    if (typeof localStorage === 'undefined') {
      return [];
    }

    try {
      const guardado = localStorage.getItem(this.storageKey);

      if (!guardado) {
        return [];
      }

      const datos: unknown = JSON.parse(guardado);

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

  private guardarCarrito(items: ProductoCarrito[]): void {
    this.carrito.set(items);

    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(
          this.storageKey,
          JSON.stringify(items)
        );
      } catch {
        return;
      }
    }
  }

  disponible(producto: Producto): boolean {
    return producto.disponibilidad && producto.disponible_para_venta === true;
  }

  readonly maximoProductosDistintos = MAX_PRODUCTOS_DISTINTOS;
  readonly maxUnidadesPorProducto = MAX_UNIDADES_POR_PRODUCTO;
  readonly maximoTotalArticulos = MAX_TOTAL_ARTICULOS;

  puedeAgregar(producto: Producto): boolean {
    if (!this.disponible(producto)) return false;
    const actual = this.carrito().find(item => item.id_producto === producto.id_producto);
    const totalActual = this.carrito().reduce((suma, item) => suma + item.cantidad, 0);
    if (actual) {
      return actual.cantidad < this.maxUnidadesPorProducto && totalActual < this.maximoTotalArticulos;
    }
    return this.carrito().length < this.maximoProductosDistintos && totalActual < this.maximoTotalArticulos;
  }

  agregar(producto: Producto): void {
    if (!this.puedeAgregar(producto)) {
      return;
    }

    const actual = this.carrito().find(
      item => item.id_producto === producto.id_producto
    );

    if (actual) {
      this.guardarCarrito(
        this.carrito().map(item =>
          item.id_producto === producto.id_producto
            ? {
                ...item,
                cantidad: Math.min(this.maxUnidadesPorProducto, item.cantidad + 1)
              }
            : item
        )
      );
    } else {
      this.guardarCarrito([
        ...this.carrito(),
        {
          id_producto: producto.id_producto,
          cantidad: 1
        }
      ]);
    }
  }

  cambiarCantidad(id: number, cambio: number): void {
    const actuales = this.carrito();
    const itemActual = actuales.find(item => item.id_producto === id);
    if (!itemActual) return;
    if (cambio > 0 && this.cantidadCarrito() >= this.maximoTotalArticulos) return;
    const items = actuales
      .map(item =>
        item.id_producto === id
          ? {
              ...item,
              cantidad: Math.max(
                0,
                Math.min(
                  this.maxUnidadesPorProducto,
                  item.cantidad + cambio
                )
              )
            }
          : item
      )
      .filter(item => item.cantidad > 0);

    this.guardarCarrito(items);
  }

  moneda(valor: number): string {
    return valor.toLocaleString('es-MX', {
      style: 'currency',
      currency: 'MXN'
    });
  }
}
