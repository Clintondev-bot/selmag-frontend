import { Routes } from '@angular/router';
import { requiereAdmin, requiereSesion } from './servicios/sesion.service';

// Páginas de la tienda. Cada una se descarga solo cuando se visita (lazy loading).
export const routes: Routes = [
  { path: '', title: 'SELMAG · Tableros y materiales eléctricos',
    loadComponent: () => import('./paginas/inicio.component').then((m) => m.InicioComponent) },
  { path: 'producto/:sku', title: 'Producto · SELMAG',
    loadComponent: () => import('./paginas/producto.component').then((m) => m.ProductoComponent) },
  { path: 'carrito', title: 'Carrito · SELMAG',
    loadComponent: () => import('./paginas/carrito.component').then((m) => m.CarritoComponent) },
  { path: 'ingresar', title: 'Ingresar · SELMAG',
    loadComponent: () => import('./paginas/ingresar.component').then((m) => m.IngresarComponent) },
  { path: 'finalizar', title: 'Finalizar pedido · SELMAG', canActivate: [requiereSesion],
    loadComponent: () => import('./paginas/finalizar.component').then((m) => m.FinalizarComponent) },
  { path: 'mis-pedidos', title: 'Mis pedidos · SELMAG', canActivate: [requiereSesion],
    loadComponent: () => import('./paginas/mis-pedidos.component').then((m) => m.MisPedidosComponent) },
  { path: 'armador', title: 'Armador de tablero · SELMAG',
    loadComponent: () => import('./paginas/armador.component').then((m) => m.ArmadorComponent) },
  { path: 'admin', title: 'Administración · SELMAG', canActivate: [requiereAdmin],
    loadComponent: () => import('./paginas/admin.component').then((m) => m.AdminComponent) },
  { path: '**', redirectTo: '' },
];
