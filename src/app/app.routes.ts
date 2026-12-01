import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Bienvenido | PizzaTronics',
    loadComponent: () =>
      import('./pages/publico/bienvenida').then(m => m.Bienvenida)
  },
  {
    path: 'modalidad',
    title: 'Elige tu pedido | PizzaTronics',
    loadComponent: () =>
      import('./pages/publico/modalidad').then(m => m.ModalidadPublico)
  },
  {
    path: 'acceso-cliente',
    title: 'Acceso a domicilio | PizzaTronics',
    loadComponent: () =>
      import('./pages/publico/acceso-cliente').then(m => m.AccesoClientePublico)
  },
  {
    path: 'menu',
    title: 'Nuestro menú | PizzaTronics',
    loadComponent: () =>
      import('./pages/publico/menu').then(m => m.MenuPublico)
  },
  {
    path: 'checkout',
    title: 'Finalizar pedido | PizzaTronics',
    loadComponent: () =>
      import('./pages/publico/checkout').then(m => m.CheckoutPublico)
  },
  {
    path: 'nosotros',
    title: 'Nosotros | PizzaTronics',
    data: { tipo: 'nosotros' },
    loadComponent: () =>
      import('./pages/publico/informacion').then(m => m.Informacion)
  },
  {
    path: 'privacidad',
    title: 'Privacidad | PizzaTronics',
    data: { tipo: 'privacidad' },
    loadComponent: () =>
      import('./pages/publico/informacion').then(m => m.Informacion)
  },
  {
    path: 'tablero',
    title: 'Tablero de pedidos | PizzaTronics',
    loadComponent: () =>
      import('./pages/publico/tablero').then(m => m.TableroSucursal)
  },
  {
    path: 'seguimiento/:token',
    title: 'Seguimiento de pedido | PizzaTronics',
    loadComponent: () =>
      import('./pages/publico/seguimiento').then(m => m.SeguimientoPage)
  },
  {
    path: 'login',
    title: 'Iniciar sesión | PizzaTronics',
    loadComponent: () =>
      import('./pages/login/login').then(m => m.LoginPage)
  },
  {
    path: 'admin',
    data: { roles: ['administrador'] },
    canActivate: [authGuard],
    title: 'Administración | PizzaTronics',
    loadComponent: () =>
      import('./pages/dashboard/dashboard').then(m => m.Dashboard)
  },

{
  path: 'admin/recetas',
  canActivate: [authGuard],
  data: { roles: ['almacen', 'super admin'] },
  title: 'Recetas | PizzaTronics',
  loadComponent: () =>
    import('./pages/recetas/recetas').then(m => m.RecetasPage)
},

  {
    path: 'admin/productos',
    data: { roles: ['administrador'] },
    canActivate: [authGuard],
    title: 'Productos | PizzaTronics',
    loadComponent: () =>
      import('./pages/productos/productos').then(m => m.ProductosPage)
  },
  {
    path: 'admin/clientes',
    data: { roles: ['cajero'] },
    canActivate: [authGuard],
    title: 'Clientes | PizzaTronics',
    loadComponent: () =>
      import('./pages/clientes/clientes').then(m => m.ClientesPage)
  },
  {
    path: 'admin/pedidos',
    data: { roles: ['cajero'] },
    canActivate: [authGuard],
    title: 'Pedidos | PizzaTronics',
    loadComponent: () =>
      import('./pages/pedidos/pedidos').then(m => m.PedidosPage)
  },
  {
    path: 'admin/repartidor',
    data: { roles: ['repartidor'] },
    canActivate: [authGuard],
    title: 'Entregas a domicilio | PizzaTronics',
    loadComponent: () => import('./pages/repartidor/repartidor').then(m => m.RepartidorPage)
  },
  {
    path: 'admin/cocina',
    data: { roles: ['cocinero'] },
    canActivate: [authGuard],
    title: 'Cocina | PizzaTronics',
    loadComponent: () =>
      import('./pages/cocina').then(m => m.CocinaPage)
  },

{
  path: 'admin/inventario',
  data: { roles: ['almacen'] },
  canActivate: [authGuard],
  title: 'Inventario | PizzaTronics',
  loadComponent: () =>
    import('./pages/inventario/inventario')
      .then(m => m.InventarioPage)
},

  {
    path: 'admin/empleados',
    data: { roles: ['administrador'] },
    canActivate: [authGuard],
    title: 'Empleados | PizzaTronics',
    loadComponent: () =>
      import('./pages/empleados/empleados').then(m => m.EmpleadosPage)
  },
  {
    path: 'admin/ventas',
    data: { roles: ['administrador', 'cajero'] },
    canActivate: [authGuard],
    title: 'Ventas | PizzaTronics',
    loadComponent: () =>
      import('./pages/ventas/ventas').then(m => m.VentasPage)
  },
  {
    path: 'productos',
    redirectTo: 'admin/productos'
  },
  {
    path: 'clientes',
    redirectTo: 'admin/clientes'
  },
  {
    path: 'pedidos',
    redirectTo: 'admin/pedidos'
  },

{
  path: 'admin/recetas',
  canActivate: [authGuard],
  data: {
    roles: ['almacen', 'super admin']
  },
  title: 'Recetas | PizzaTronics',
  loadComponent: () =>
    import('./pages/recetas/recetas').then(m => m.RecetasPage)
},
  {
    path: '**',
    redirectTo: ''
  }
];
