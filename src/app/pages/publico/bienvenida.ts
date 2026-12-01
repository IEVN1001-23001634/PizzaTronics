import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-bienvenida',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="welcome">
      <main class="welcome-main">
        <a
          routerLink="/menu"
          class="welcome-logo"
          aria-label="Abrir menú de PizzaTronics"
        >
          <img
            src="/Logo_PizzaTronics.png"
            alt="Logotipo oficial de PizzaTronics"
          />
        </a>

        <div class="welcome-slogan">
          <span>Sabor que conecta</span>
        </div>

        <div class="welcome-content">
          <h1>¡Bienvenido!</h1>

          <p>
            Toca el logotipo para explorar el menú y armar tu pedido
            en PizzaTronics.
          </p>
        </div>
      </main>

      <footer class="welcome-footer">
        <nav class="footer-links" aria-label="Información">
          <a routerLink="/nosotros">Sobre nosotros</a>
          <span class="separator">•</span>
          <a routerLink="/privacidad">
            Política de privacidad
          </a>
        </nav>

        <small>
          © PizzaTronics 2026. Todos los derechos reservados.
        </small>
      </footer>
    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Lilita+One&family=Baloo+2:wght@400;600;700;800&display=swap');

    :host {
      display: block;
      min-height: 100dvh;
    }

    .welcome {
      min-height: 100dvh;
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
      padding-inline: clamp(16px, 3vw, 40px);
      position: relative;
      isolation: isolate;
      overflow: hidden;
      color: #1F1F1F;
      font-family: 'Baloo 2', Arial, sans-serif;
      background-color: #FFF8E7;
      background-image: url('/fondo-pizzatronics.png');
      background-size: cover;
      background-position: center;
      background-repeat: no-repeat;
    }

    .welcome-main {
      flex: 1;
      width: 100%;
      max-width: 980px;
      margin: 0 auto;
      padding: clamp(30px, 5vh, 65px) 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: clamp(12px, 2vw, 20px);
      text-align: center;
      box-sizing: border-box;
    }

    .welcome-logo {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: min(75vw, 430px);
      max-height: 48dvh;
      text-decoration: none;
      cursor: pointer;
      transform-origin: center bottom;
      transition:
        transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1),
        filter 0.35s ease;
      animation: logoAppear 0.65s ease backwards;
    }

    .welcome-logo img {
      display: block;
      width: 100%;
      max-height: 48dvh;
      height: auto;
      object-fit: contain;
      filter: drop-shadow(
        0 16px 20px rgba(31, 31, 31, 0.14)
      );
      transition: filter 0.35s ease;
    }

    @media (hover: hover) and (pointer: fine) {
      .welcome-logo:hover {
        transform: translateY(-8px) rotate(-3deg) scale(1.06);
      }

      .welcome-logo:hover img {
        filter: drop-shadow(
          0 24px 26px rgba(75, 20, 91, 0.25)
        );
      }
    }

    .welcome-logo:active {
      transform: translateY(1px) scale(0.97);
    }

    .welcome-logo:focus-visible {
      outline: 3px solid #7B2CBF;
      outline-offset: 8px;
      border-radius: 18px;
    }

    .welcome-slogan {
      margin-top: -8px;
      text-align: center;
    }

    .welcome-slogan span {
      font-family: 'Lilita One', 'Baloo 2', sans-serif;
      font-size: clamp(20px, 3vw, 30px);
      line-height: 1.2;
      color: #4B145B;
      letter-spacing: 0.5px;
      text-shadow: 2px 2px 0 #F4C542;
    }

    .welcome-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      width: 100%;
      max-width: 650px;
      padding: 12px 18px;
      border-radius: 24px;
      box-sizing: border-box;
      background: rgba(255, 248, 231, 0.48);
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
    }

    .welcome-content h1 {
      margin: 0;
      font-family: 'Lilita One', 'Baloo 2', Arial, sans-serif;
      font-size: clamp(36px, 5vw, 60px);
      line-height: 1.15;
      font-weight: 400;
      letter-spacing: 0.2px;
      color: #D62828;
      text-shadow: 3px 3px 0 #F4C542;
    }

    .welcome-content p {
      margin: 0;
      max-width: 580px;
      font-family: 'Baloo 2', Arial, sans-serif;
      font-size: clamp(15px, 2.2vw, 21px);
      line-height: 1.55;
      font-weight: 600;
      color: #4A3C35;
    }

    .welcome-footer {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      gap: 10px;
      width: fit-content;
      max-width: 100%;
      margin: 0 auto clamp(16px, 3vh, 28px);
      padding: 16px clamp(24px, 4vw, 48px);
      box-sizing: border-box;
      background: rgba(255, 248, 231, 0.94);
      border: 1px solid rgba(244, 197, 66, 0.65);
      border-radius: 18px;
      box-shadow: 0 8px 30px rgba(31, 31, 31, 0.18);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      position: relative;
      z-index: 2;
    }

    .footer-links {
      display: flex;
      justify-content: center;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px 20px;
      text-align: center;
    }

    .footer-links a {
      color: #4B145B;
      font-family: 'Baloo 2', Arial, sans-serif;
      font-size: clamp(14px, 1.8vw, 17px);
      font-weight: 800;
      line-height: 1.4;
      text-decoration: none;
      transition:
        color 0.2s ease,
        transform 0.2s ease;
    }

    .footer-links a:hover {
      color: #D62828;
      transform: translateY(-2px);
    }

    .footer-links a:focus-visible {
      outline: 2px solid #7B2CBF;
      outline-offset: 4px;
      border-radius: 4px;
    }

    .separator {
      color: #D62828;
      font-size: 15px;
      font-weight: 800;
    }

    .welcome-footer small {
      color: #795A48;
      font-family: 'Baloo 2', Arial, sans-serif;
      font-size: clamp(12px, 1.5vw, 14px);
      font-weight: 600;
      line-height: 1.3;
      text-align: center;
    }

    @keyframes logoAppear {
      from {
        opacity: 0;
        transform: translateY(15px) scale(0.94);
      }

      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    @media (max-width: 768px) {
      .welcome {
        background-position: center;
      }

      .welcome-main {
        padding: 25px 0;
        gap: 14px;
      }

      .welcome-logo {
        width: min(82vw, 370px);
      }

      .welcome-logo img {
        max-height: 42dvh;
      }

      .welcome-content {
        max-width: 92%;
      }
    }

    @media (max-width: 480px) {

      .welcome {
        padding-inline: 12px;
        background-position: center;
      }

      .welcome-main {
        padding: 64px 0 18px;
        gap: 12px;
      }

      .welcome-logo {
        width: min(85vw, 310px);
        max-height: 40dvh;
      }

      .welcome-logo img {
        max-height: 40dvh;
      }

      .welcome-slogan {
        margin-top: 0;
      }

      .welcome-slogan span {
        font-size: 23px;
      }

      .welcome-content {
        max-width: 92%;
        padding: 12px;
        background: rgba(255, 248, 231, 0.65);
      }

      .welcome-content h1 {
        font-size: clamp(34px, 9vw, 44px);
      }

      .welcome-content p {
        font-size: 15px;
        max-width: 320px;
        line-height: 1.45;
      }

      .welcome-footer {
        width: calc(100% - 12px);
        max-width: 420px;
        margin-bottom: 14px;
        padding: 14px 12px;
        gap: 8px;
        border-radius: 14px;
        background: rgba(255, 248, 231, 0.94);
      }

      .footer-links {
        flex-direction: row;
        flex-wrap: wrap;
        gap: 8px 12px;
      }

      .footer-links a {
        font-size: 13px;
      }

      .welcome-footer small {
        font-size: 11px;
      }
    }

    @media (max-height: 650px) {
      .welcome-main {
        padding-block: 12px;
        gap: 8px;
      }

      .welcome-logo,
      .welcome-logo img {
        max-height: 35dvh;
      }

      .welcome-content h1 {
        font-size: clamp(30px, 5vw, 44px);
      }

      .welcome-content p {
        font-size: 14px;
      }

      .welcome-footer {
        padding-block: 12px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .welcome-logo,
      .welcome-logo img {
        animation: none;
        transition: none;
      }

      .footer-links a {
        transition: none;
      }
    }
  `]
})
export class Bienvenida {}
