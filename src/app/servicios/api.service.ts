import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Categoria, Cotizacion, Health, Kit, MetodoEntrega, NuevoPedido, Pedido, Producto, Resumen, Sesion, Usuario, EstadoPedido,
} from './modelos';

// Capa de presentación -> capa de negocio. Las rutas /api/* las
// redirige Nginx al contenedor "backend" (ver nginx.conf).
// El token de sesión lo agrega authInterceptor (sesion.service.ts).
@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  // ----- Catálogo -----
  health(): Observable<Health> {
    return this.http.get<Health>('/api/health');
  }

  categorias(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>('/api/categorias');
  }

  productos(q = '', categoria = ''): Observable<Producto[]> {
    let params = new HttpParams();
    if (q) params = params.set('q', q);
    if (categoria) params = params.set('categoria', categoria);
    return this.http.get<Producto[]>('/api/productos', { params });
  }

  producto(sku: string): Observable<Producto> {
    return this.http.get<Producto>(`/api/productos/${encodeURIComponent(sku)}`);
  }

  // ----- Cuentas -----
  registro(datos: { nombre: string; email: string; password: string; telefono: string }): Observable<Sesion> {
    return this.http.post<Sesion>('/api/auth/registro', datos);
  }

  login(email: string, password: string): Observable<Sesion> {
    return this.http.post<Sesion>('/api/auth/login', { email, password });
  }

  yo(): Observable<Usuario> {
    return this.http.get<Usuario>('/api/auth/yo');
  }

  // ----- Carrito y pedidos -----
  cotizar(items: { sku: string; cantidad: number }[], metodo_entrega: MetodoEntrega): Observable<Cotizacion> {
    return this.http.post<Cotizacion>('/api/pedidos/cotizar', { items, metodo_entrega });
  }

  crearPedido(pedido: NuevoPedido): Observable<Pedido> {
    return this.http.post<Pedido>('/api/pedidos', pedido);
  }

  misPedidos(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>('/api/pedidos');
  }

  // ----- Administración -----
  resumen(): Observable<Resumen> {
    return this.http.get<Resumen>('/api/admin/resumen');
  }

  pedidosAdmin(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>('/api/admin/pedidos');
  }

  cambiarEstado(id: number, estado: EstadoPedido): Observable<Pedido> {
    return this.http.patch<Pedido>(`/api/admin/pedidos/${id}`, { estado });
  }

  actualizarProducto(sku: string, cambios: { precio?: number; stock?: number }): Observable<Producto> {
    return this.http.patch<Producto>(`/api/admin/productos/${encodeURIComponent(sku)}`, cambios);
  }

  // ----- Armador de tablero -----
  kits(): Observable<Kit[]> {
    return this.http.get<Kit[]>('/api/armador/kits');
  }
}

// Extrae el mensaje de error que envía la API ({ error: '...' })
export function mensajeError(err: unknown, porDefecto = 'No se pudo completar la operación.'): string {
  const e = err as { error?: { error?: string }; status?: number };
  if (e?.status === 0) return 'No hay conexión con el servidor.';
  return e?.error?.error || porDefecto;
}
