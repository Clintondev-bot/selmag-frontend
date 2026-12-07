import { Component, Input, OnChanges, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../servicios/api.service';
import { CarritoService } from '../servicios/carrito.service';
import { Producto } from '../servicios/modelos';

// Página 2: Detalle de producto (/producto/:sku)
@Component({
  selector: 'app-producto',
  standalone: true,
  imports: [DecimalPipe, FormsModule, RouterLink],
  template: `
    <p><a routerLink="/">← Volver al catálogo</a></p>
    @if (error) {
      <p class="error">{{ error }}</p>
    } @else if (!producto) {
      <p class="muted">Cargando producto…</p>
    } @else {
      <div class="detalle">
        <div class="foto">⚡</div>
        <div class="panel">
          <small class="meta">{{ producto.marca }} · SKU {{ producto.sku }}</small>
          <h1>{{ producto.nombre }}</h1>
          <p>
            <a [routerLink]="['/']" [queryParams]="{ categoria: producto.categoria_slug }">{{ producto.categoria }}</a>
            @if (producto.mas_vendido) { · <span class="badge dark">Más vendido</span> }
          </p>
          <p class="muted">{{ producto.descripcion || 'Producto de calidad garantizada con soporte técnico de SELMAG.' }}</p>

          <div class="price">
            S/ {{ producto.precio | number: '1.2-2' }}
            @if (producto.precio_anterior) { <s>S/ {{ producto.precio_anterior | number: '1.2-2' }}</s> }
            <small>inc. IGV</small>
          </div>

          @if (producto.stock > 0) {
            <p class="stock">● {{ producto.stock }} unidades en stock · entrega inmediata</p>
          } @else if (producto.a_pedido_dias) {
            <p class="stock pedido">● Fabricación a pedido · {{ producto.a_pedido_dias }} días hábiles</p>
          } @else {
            <p class="stock agotado">● Agotado por el momento</p>
          }

          <div class="aviso volumen">
            <strong>Descuento por volumen:</strong> 5 % desde 5 unidades y 8 % desde 10 unidades.
          </div>

          @if (disponible()) {
            <div class="comprar">
              <label class="campo">
                Cantidad
                <input type="number" min="1" [max]="maximo()" [(ngModel)]="cantidad" />
              </label>
              <button class="btn" (click)="agregar()">Agregar al carrito</button>
            </div>
            @if (mensaje) {
              <p class="exito">{{ mensaje }} <a routerLink="/carrito">Ver carrito →</a></p>
            }
          }
        </div>
      </div>
    }
  `,
  styles: [`
    .detalle { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr); gap: 24px; }
    .foto { background: #fff; border: 1px solid #e2e7ef; border-radius: 10px; display: grid; place-items: center; font-size: 120px; min-height: 320px; }
    .volumen { margin: 12px 0; font-size: 13px; }
    .comprar { display: flex; align-items: flex-end; gap: 12px; }
    .comprar .campo { margin: 0; }
    .comprar input { width: 100px; }
    @media (max-width: 800px) { .detalle { grid-template-columns: 1fr; } }
  `],
})
export class ProductoComponent implements OnChanges {
  private api = inject(ApiService);
  private carrito = inject(CarritoService);

  @Input() sku = ''; // viene de la ruta /producto/:sku

  producto: Producto | null = null;
  error = '';
  cantidad = 1;
  mensaje = '';

  ngOnChanges(): void {
    this.producto = null;
    this.error = '';
    this.api.producto(this.sku).subscribe({
      next: (p) => (this.producto = p),
      error: () => (this.error = 'No encontramos ese producto.'),
    });
  }

  disponible(): boolean {
    return !!this.producto && (this.producto.stock > 0 || !!this.producto.a_pedido_dias);
  }

  maximo(): number {
    return this.producto && this.producto.stock > 0 ? this.producto.stock : 999;
  }

  agregar(): void {
    if (!this.producto) return;
    const cantidad = Math.max(1, Math.min(this.maximo(), Math.floor(Number(this.cantidad)) || 1));
    this.carrito.agregar(this.producto, cantidad);
    this.mensaje = `Agregaste ${cantidad} × ${this.producto.nombre}.`;
  }
}
