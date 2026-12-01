
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-informacion',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="information-page">
      <header>
        <a routerLink="/">🍕 PizzaTronics</a>
      </header>

      <main>
        @if (tipo === 'nosotros') {
          <span class="eyebrow">CONÓCENOS</span>
          <h1>Sobre PizzaTronics</h1>

          <p>
            PizzaTronics es una propuesta académica
            de una pizzería que combina la atención
            al cliente con herramientas digitales.
          </p>

          <p>
            Nuestro objetivo es ofrecer una experiencia
            sencilla para consultar el menú, realizar
            pedidos y conocer su estado de preparación.
          </p>

          <p>
            El proyecto integra una plataforma de
            pedidos y un sistema administrativo para
            organizar las operaciones de la pizzería.
          </p>
        } @else {
          <span class="eyebrow">INFORMACIÓN IMPORTANTE</span>
          <h1>Política de privacidad</h1>

          <p>
            Esta plataforma es una demostración
            desarrollada con fines académicos.
          </p>

          <p>
            Para simular pedidos se podrán solicitar
            datos como nombre, teléfono y dirección
            de entrega.
          </p>

          <p>
            La opción para recordar los datos del
            cliente será voluntaria y podrá
            desactivarse.
          </p>

          <p>
            Los pagos serán simulados. No se realizarán
            transacciones bancarias ni deberán
            proporcionarse datos de tarjetas reales.
          </p>

          <p>
            Este texto es provisional y no constituye
            un aviso de privacidad legal definitivo.
          </p>
        }

        <a routerLink="/" class="back-button">
          ← Volver al inicio
        </a>
      </main>

      <footer>PizzaTronics · Proyecto académico</footer>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100dvh;
      font-family: Arial, Helvetica, sans-serif;
    }

    .information-page {
      min-height: 100dvh;
      background: #FFFDF8;
      color: #402819;
      display: flex;
      flex-direction: column;
    }

    header {
      background: #FFF7CC;
      padding: 26px 7%;
    }

    header a {
      color: #E84F18;
      font-size: 21px;
      font-weight: 900;
      text-decoration: none;
    }

    main {
      width: min(720px, 88%);
      margin: 75px auto;
      flex: 1;
    }

    .eyebrow {
      color: #E84F18;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 2px;
    }

    h1 {
      font-size: clamp(32px, 5vw, 48px);
      margin: 18px 0 30px;
    }

    p {
      color: #80624B;
      line-height: 1.9;
      margin-bottom: 22px;
    }

    .back-button {
      display: inline-block;
      margin-top: 20px;
      padding: 16px 25px;
      background: #E84F18;
      color: white;
      border-radius: 40px;
      text-decoration: none;
      font-weight: 700;
    }

    footer {
      border-top: 1px solid #F0E5D9;
      color: #80624B;
      text-align: center;
      font-size: 12px;
      padding: 25px;
    }
  `]
})
export class Informacion {
  private readonly ruta = inject(ActivatedRoute);

  readonly tipo = this.ruta.snapshot.data['tipo'] as string;
}
