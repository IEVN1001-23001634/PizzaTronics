import { Component, OnInit, signal } from '@angular/core';
import { API_URL } from '../core/api';

interface Ingrediente {
  id_ingrediente: number;
  nombre: string;
  stock_actual: number;
  stock_minimo: number;
  unidad: string;
}

@Component({
  selector: 'app-inventario',
  standalone: true,
  template: `
    <section class="wrap">
      <header>
        <div>
          <small>PIZZATRONICS / INVENTARIO</small>
          <h1>Existencias de ingredientes</h1>
          <p>Se actualizan cuando se registra o cancela un pedido.</p>
        </div>
        <button type="button" (click)="cargar()">Actualizar</button>
      </header>
      @if (error()) { <p class="error">{{ error() }}</p> }
      <div class="table-wrap">
        <table>
          <thead><tr><th>Ingrediente</th><th>Existencia</th><th>Mínimo</th><th>Estado</th></tr></thead>
          <tbody>
            @for (item of ingredientes(); track item.id_ingrediente) {
              <tr>
                <td>{{ item.nombre }}</td>
                <td>{{ item.stock_actual }} {{ item.unidad }}</td>
                <td>{{ item.stock_minimo }} {{ item.unidad }}</td>
                <td><span [class.low]="item.stock_actual <= item.stock_minimo">{{ item.stock_actual <= item.stock_minimo ? 'Stock bajo' : 'Disponible' }}</span></td>
              </tr>
            } @empty {
              <tr><td colspan="4">No hay ingredientes registrados.</td></tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `,
  styles: [`
    :host { display: block; }
    .wrap { padding: 28px; color: #4B145B; }
    header { display: flex; justify-content: space-between; align-items: center; gap: 15px; margin-bottom: 24px; }
    h1 { font-size: 32px; margin: 5px 0; }
    header p { color: #806B58; }
    small { color: #D62828; font-weight: bold; letter-spacing: 2px; }
    button { background: #4B145B; color: white; border: 0; border-radius: 25px; padding: 12px 20px; cursor: pointer; }
    .table-wrap { overflow-x: auto; background: #FFFDF8; border: 2px solid #EEDFC5; border-radius: 16px; }
    table { width: 100%; border-collapse: collapse; min-width: 600px; }
    th, td { padding: 15px 17px; text-align: left; border-bottom: 1px solid #EEDFC5; }
    th { background: #FFF0C8; }
    td span { color: #218348; font-weight: bold; }
    td span.low, .error { color: #B22222; }
    @media(max-width: 650px) { .wrap { padding: 15px; } header { flex-direction: column; align-items: flex-start; } }
  `]
})
export class InventarioPage implements OnInit {
  readonly ingredientes = signal<Ingrediente[]>([]);
  readonly error = signal('');
  ngOnInit(): void { void this.cargar(); }
  async cargar(): Promise<void> {
    try {
      const respuesta = await fetch(`${API_URL}/inventario`);
      if (!respuesta.ok) throw new Error('No se pudo consultar el inventario.');
      this.ingredientes.set(await respuesta.json());
      this.error.set('');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Error de conexión.');
    }
  }
}
