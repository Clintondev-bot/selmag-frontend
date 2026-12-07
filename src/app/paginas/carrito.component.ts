import { Component, effect, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ApiService, mensajeError } from '../servicios/api.service';
import { CarritoService } from '../servicios/carrito.service';
import { SesionService } from '../servicios/sesion.service';
import { Cotizacion } from '../servicios/modelos';

// Página 3: Carrito. La API calcula los descuentos por volumen y el subtotal.
@Component({
  selector: 'app-carrito',
  standalone: true,
  imports: [DecimalPipe, RouterLink],
  template: `
    <h1>🛒 Tu carrito</h1>

    @if (carrito.items().length === 0) {
      <div class="panel vacio">
        <p>Tu carrito está vacío.</p>
        <a class="btn" routerLink="/">Ver productos</a>
        <a class="btn secundario" routerLink="/armador">Usar el armador de tablero</a>
      </div>
    } @else {
      <div class="dos-columnas">
        <table class="tabla">
          <thead>
            <tr><th>Producto</th><th class="num">Precio</th><th>Cantidad</th><th class="num">Desc.</th><th class="num">Importe</th><th></th></tr>
          </thead>
          <tbody>
            @for (item of carrito.items(); track item.sku) {
              <tr>
                <td>
                  <a [routerLink]="['/producto', item.sku]">{{ item.nombre }}</a><br />
                  <small class="muted">SKU {{ item.sku }}</small>
                </td>
                <td class="num">S/ {{ item.precio | number: '1.2-2' }}</td>
                <td>
                  <div class="cantidad">
                    <button class="btn secundario chico" (click)="carrito.cambiarCantidad(item.sku, item.cantidad - 1)">−</button>
                    <input type="number" min="1" [value]="item.cantidad" (change)="cambiar(item.sku, $event)" />
                    <button class="btn secundario chico" (click)="carrito.cambiarCantidad(item.sku, item.cantidad + 1)">+</button>
                  </div>
                </td>
                <td class="num">{{ textoDescuento(item.sku) }}</td>
                <td class="num">S/ {{ importe(item.sku, item.precio * item.cantidad) | number: '1.2-2' }}</td>
                <td><button class="btn peligro chico" (click)="carrito.quitar(item.sku)">Quitar</button></td>
              </tr>
            }
          </tbody>
        </table>

        <aside class="panel">
          <h2>Resumen</h2>
          @if (error) { <p class="error">{{ error }}</p> }
          <div class="resumen-linea"><span>Productos</span><span>{{ carrito.cantidadTotal() }} u.</span></div>
          <div class="resumen-linea"><span>Ahorro por volumen</span><span>- S/ {{ ahorro() | number: '1.2-2' }}</span></div>
          <div class="resumen-linea total"><span>Subtotal</span><span>S/ {{ (cotizacion?.subtotal ?? 0) | number: '1.2-2' }}</span></div>
          <p class="muted nota">El costo de envío se calcula en el siguiente paso. Envío gratis en Lima desde S/ 500.</p>
          <button class="btn bloque" [disabled]="!!error || !cotizacion" (click)="finalizar()">
            {{ sesion.usuario() ? 'Finalizar pedido' : 'Ingresar para finalizar' }}
          </button>
          <button class="btn secundario bloque" (click)="carrito.vaciar()">Vaciar carrito</button>
        </aside>
      </div>
    }
  `,
  styles: [`
    .vacio { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    .vacio p { margin: 0 12px 0 0; }
    .cantidad { display: flex; align-items: center; gap: 4px; }
    .cantidad input { width: 60px; text-align: center; }
    .bloque { width: 100%; margin-top: 10px; }
    .nota { font-size: 12px; }
  `],
})
export class CarritoComponent {
  private api = inject(ApiService);
  private router = inject(Router);
  readonly carrito = inject(CarritoService);
  readonly sesion = inject(SesionService);

  cotizacion: Cotizacion | null = null;
  error = '';

  constructor() {
    // Cada vez que cambia el carrito, se vuelve a cotizar con la API
    effect(() => {
      const items = this.carrito.items();
      this.cotizar(items.map((i) => ({ sku: i.sku, cantidad: i.cantidad })));
    });
  }

  private cotizar(items: { sku: string; cantidad: number }[]): void {
    if (!items.length) { this.cotizacion = null; return; }
    this.api.cotizar(items, 'RECOJO').subscribe({
      next: (c) => { this.cotizacion = c; this.error = ''; },
      error: (e) => { this.cotizacion = null; this.error = mensajeError(e); },
    });
  }

  textoDescuento(sku: string): string {
    const pct = this.cotizacion?.lineas.find((l) => l.sku === sku)?.descuento_pct ?? 0;
    return pct > 0 ? `${pct} %` : '—';
  }

  importe(sku: string, sinDescuento: number): number {
    return this.cotizacion?.lineas.find((l) => l.sku === sku)?.importe ?? sinDescuento;
  }

  ahorro(): number {
    if (!this.cotizacion) return 0;
    const sinDescuento = this.cotizacion.lineas.reduce((s, l) => s + l.precio * l.cantidad, 0);
    return Math.max(0, sinDescuento - this.cotizacion.subtotal);
  }

  cambiar(sku: string, evento: Event): void {
    this.carrito.cambiarCantidad(sku, Number((evento.target as HTMLInputElement).value));
  }

  finalizar(): void {
    this.router.navigate(['/finalizar']);
  }
}
