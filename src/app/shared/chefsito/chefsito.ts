
import { Component, computed, input } from '@angular/core';

type SeccionChefsito =
  | 'inicio'
  | 'productos'
  | 'pedidos'
  | 'clientes'
  | 'cocina'
  | 'inventario'
  | 'ventas';

@Component({
  selector: 'app-chefsito',
  standalone: true,
  templateUrl: './chefsito.html',
  styleUrl: './chefsito.scss'
})
export class Chefsito {
  seccion = input<string>('inicio');
  tamano = input<number>(150);
  animado = input<boolean>(true);

  readonly variantes: Record<SeccionChefsito, string> = {
    inicio: 'inicio.png',
    productos: 'productos.png',
    pedidos: 'pedidos.png',
    clientes: 'clientes.png',
    cocina: 'cocina.png',
    inventario: 'inventario.png',
    ventas: 'ventas.png'
  };

  readonly seccionActual = computed<SeccionChefsito>(() => {
    const valor = this.seccion().toLowerCase() as SeccionChefsito;

    return Object.prototype.hasOwnProperty.call(this.variantes, valor)
      ? valor
      : 'inicio';
  });

  readonly imagen = computed(() =>
    '/images/chefsito/' + this.variantes[this.seccionActual()]
  );

  readonly descripcion = computed(() =>
    'Chefsito, el oso de PizzaTronics, sección ' + this.seccionActual()
  );
}