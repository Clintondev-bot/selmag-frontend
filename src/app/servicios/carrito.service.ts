import { Injectable, computed, signal } from '@angular/core';
import { ItemCarrito } from './modelos';

const CLAVE = 'selmag.carrito';

// Carrito de compras. Se guarda en el navegador para no perderlo al recargar.
// Los totales oficiales (descuentos y envío) los calcula la API al cotizar.
@Injectable({ providedIn: 'root' })
export class CarritoService {
  readonly items = signal<ItemCarrito[]>(leer());
  readonly cantidadTotal = computed(() => this.items().reduce((suma, i) => suma + i.cantidad, 0));

  agregar(producto: { sku: string; nombre: string; precio: number }, cantidad = 1): void {
    const actual = this.items();
    const existente = actual.find((i) => i.sku === producto.sku);
    const nuevos = existente
      ? actual.map((i) => (i.sku === producto.sku ? { ...i, cantidad: Math.min(i.cantidad + cantidad, 999) } : i))
      : [...actual, { sku: producto.sku, nombre: producto.nombre, precio: producto.precio, cantidad }];
    this.guardar(nuevos);
  }

  cambiarCantidad(sku: string, cantidad: number): void {
    const valor = Math.max(1, Math.min(999, Math.floor(cantidad) || 1));
    this.guardar(this.items().map((i) => (i.sku === sku ? { ...i, cantidad: valor } : i)));
  }

  quitar(sku: string): void {
    this.guardar(this.items().filter((i) => i.sku !== sku));
  }

  vaciar(): void {
    this.guardar([]);
  }

  private guardar(items: ItemCarrito[]): void {
    this.items.set(items);
    try { localStorage.setItem(CLAVE, JSON.stringify(items)); } catch { /* sin almacenamiento */ }
  }
}

function leer(): ItemCarrito[] {
  try {
    const guardado = localStorage.getItem(CLAVE);
    return guardado ? (JSON.parse(guardado) as ItemCarrito[]) : [];
  } catch {
    return [];
  }
}
