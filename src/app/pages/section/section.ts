
import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Chefsito } from '../../shared/chefsito/chefsito';

@Component({
  selector: 'app-section',
  standalone: true,
  imports: [Chefsito],
  template: `
    <div class="section-page">
      <span class="eyebrow">PIZZATRONICS</span>

      <h1>{{ titulo }}</h1>

      <div class="module-note">
        <p>Este módulo está preparado para su desarrollo.</p>
        <app-chefsito [seccion]="seccion" />
      </div>

      <div class="placeholder">
        <span class="pizza-icon">🍕</span>
        <h2>Módulo de {{ titulo }}</h2>
        <p>Próximamente integraremos las funciones de esta sección.</p>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      min-width: 0;
    }

    .section-page {
      width: 100%;
      max-width: 1400px;
      min-width: 0;
      margin: 0 auto;
    }

    .eyebrow {
      color: #e84f18;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 1px;
    }

    h1 {
      font-size: clamp(24px, 3vw, 32px);
      margin: 12px 0;
      overflow-wrap: anywhere;
    }

    p {
      color: #777;
      line-height: 1.5;
      margin: 0;
    }

    .module-note {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 8px;
    }

    .placeholder {
      margin-top: 28px;
      padding: clamp(24px, 6vw, 90px) 16px;
      background: white;
      border: 1px dashed #ddd;
      border-radius: 16px;
      text-align: center;
      min-width: 0;
    }

    .pizza-icon {
      font-size: 45px;
    }

    .placeholder h2 {
      margin-top: 15px;
      font-size: clamp(18px, 2.5vw, 24px);
      overflow-wrap: anywhere;
    }
  `]
})
export class Section {
  private route = inject(ActivatedRoute);

  get seccion(): string {
    return this.route.snapshot.routeConfig?.path ?? 'inicio';
  }

  get titulo(): string {
    return this.seccion.charAt(0).toUpperCase() + this.seccion.slice(1);
  }
}