import {
  Component,
  DestroyRef,
  computed,
  inject,
  signal
} from '@angular/core';

import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Auth } from './core/services/auth';

interface MenuItem {
  nombre: string;
  ruta: string;
  icono: string;
  roles: string[];
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly auth = inject(Auth);
  readonly menuOpen = signal(false);
  readonly cerrandoSesion = signal(false);
  readonly errorSesion = signal('');

  readonly esAdmin = signal(
    this.router.url === '/admin' ||
    this.router.url.startsWith('/admin/')
  );


private readonly opciones: MenuItem[] = [
  {
    nombre: 'Inicio',
    ruta: '/admin',
    icono: '⌂',
    roles: ['administrador']
  },
  {
  nombre: 'Empleados',
  ruta: '/admin/empleados',
  icono: '♙',
  roles: ['administrador']
},
  {
    nombre: 'Productos',
    ruta: '/admin/productos',
    icono: '◇',
    roles: ['administrador']
  },
  {
    nombre: 'Pedidos',
    ruta: '/admin/pedidos',
    icono: '▤',
    roles: ['cajero']
  },
  {
    nombre: 'Clientes',
    ruta: '/admin/clientes',
    icono: '♙',
    roles: ['cajero']
  },
  {
    nombre: 'Cocina',
    ruta: '/admin/cocina',
    icono: '♨',
    roles: ['cocinero']
  },
  {
    nombre: 'Entregas',
    ruta: '/admin/repartidor',
    icono: '🛵',
    roles: ['repartidor']
  },
  {
    nombre: 'Inventario',
    ruta: '/admin/inventario',
    icono: '▣',
    roles: ['almacen']
  },
  {
    nombre: 'Recetas',
    ruta: '/admin/recetas',
    icono: '▦',
    roles: ['almacen']
  },
  {
    nombre: 'Ventas',
    ruta: '/admin/ventas',
    icono: '▥',
    roles: ['administrador', 'cajero']
  }
];

  readonly menu = computed(() => {
    const usuario = this.auth.usuario();

    if (!usuario) {
      return [];
    }

    return this.opciones.filter(opcion =>
      this.auth.tienePermiso(opcion.roles, usuario)
    );
  });

  readonly nombreEmpleado = computed(() => {
    const usuario = this.auth.usuario();

    if (!usuario) {
      return 'Empleado';
    }

    return `${usuario.nombre} ${usuario.apellido_paterno}`.trim();
  });

  readonly rolEmpleado = computed(() =>
    this.auth.usuario()?.rol ?? 'Personal'
  );

  readonly iniciales = computed(() => {
    const usuario = this.auth.usuario();

    if (!usuario) {
      return 'PT';
    }

    return `${usuario.nombre.charAt(0)}${usuario.apellido_paterno.charAt(0)}`
      .toUpperCase();
  });

  constructor() {
    this.router.events
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(evento => {
        if (evento instanceof NavigationEnd) {
          const ruta = evento.urlAfterRedirects;

          this.esAdmin.set(
            ruta === '/admin' ||
            ruta.startsWith('/admin/')
          );

          this.menuOpen.set(false);
        }
      });
  }

  cerrarMenu(): void {
    this.menuOpen.set(false);
  }

  async salir(): Promise<void> {
    if (this.cerrandoSesion()) {
      return;
    }

    this.cerrandoSesion.set(true);
    this.errorSesion.set('');

    try {
      const resultado = await this.auth.cerrarSesion();

      if (!resultado) {
        this.errorSesion.set(
          'No se pudo cerrar la sesión. Intenta nuevamente.'
        );
        return;
      }

      this.menuOpen.set(false);
      await this.router.navigateByUrl('/login');
    } finally {
      this.cerrandoSesion.set(false);
    }
  }
}
