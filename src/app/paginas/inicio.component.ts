import { Component, OnInit, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../servicios/api.service';
import { CarritoService } from '../servicios/carrito.service';
import { Categoria, Producto } from '../servicios/modelos';

// Página 1: Inicio / catálogo. Categorías, buscador y productos.
@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [DecimalPipe, RouterLink],
  template: `
    <section>
      <h2>Compra por categoría</h2>
      <div class="cats">
        @for (c of categorias; track c.id) {
          <button class="cat" [class.active]="categoriaActiva === c.slug" (click)="filtrar(c.slug)">
            <strong>{{ c.nombre }}</strong>
            <span>{{ c.productos }} productos</span>
          </button>
        }
      </div>
    </section>

    <a class="banner-armador" routerLink="/armador">
      <span>🔧</span>
      <div>
        <strong>¿No sabes qué comprar para tu tablero?</strong>
        <small>Usa el Armador de tablero: elige tu tipo de instalación y te sugerimos el kit completo.</small>
      </div>
      <b>Armar mi tablero →</b>
    </a>

    <section>
      <h2>
        @if (busqueda) { Resultados para “{{ busqueda }}” }
        @else if (categoriaActiva) { {{ nombreCategoria() }} }
        @else { Los más vendidos y todo el catálogo }
      </h2>

      @if (cargando) {
        <p class="muted">Cargando productos…</p>
      } @else if (error) {
        <p class="error">{{ error }}</p>
      } @else if (productos.length === 0) {
        <p class="muted">No se encontraron productos.</p>
      } @else {
        <div class="grid">
          @for (p of productos; track p.id) {
            <article class="card">
              <div class="badges">
                @if (p.mas_vendido) { <span class="badge dark">Más vendido</span> }
                @if (descuento(p) > 0) { <span class="badge yellow">-{{ descuento(p) }}%</span> }
              </div>
              <a class="thumb" [routerLink]="['/producto', p.sku]">⚡</a>
              <small class="meta">{{ p.marca }} · SKU {{ p.sku }}</small>
              <h3><a [routerLink]="['/producto', p.sku]">{{ p.nombre }}</a></h3>
              @if (p.stock > 0) {
                <span class="stock">● +{{ p.stock }} en stock</span>
              } @else if (p.a_pedido_dias) {
                <span class="stock pedido">● A pedido · {{ p.a_pedido_dias }} días hábiles</span>
              } @else {
                <span class="stock agotado">● Agotado</span>
              }
              <div class="price">
                S/ {{ p.precio | number: '1.2-2' }}
                @if (p.precio_anterior) { <s>S/ {{ p.precio_anterior | number: '1.2-2' }}</s> }
                <small>inc. IGV</small>
              </div>
              <button class="btn add" [disabled]="!disponible(p)" (click)="agregar(p)">
                {{ agregado === p.sku ? '✓ Agregado' : 'Agregar al carrito' }}
              </button>
            </article>
          }
        </div>
      }
    </section>
  `,
  styles: [`
    .cats { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 12px; }
    .cat { background: #fff; border: 1px solid #e2e7ef; border-radius: 10px; padding: 16px; text-align: left; cursor: pointer; }
    .cat strong { display: block; color: #12294d; font-size: 14px; }
    .cat span { color: #6b7a90; font-size: 12px; }
    .cat.active { border-color: #f5b800; box-shadow: 0 0 0 2px #f5b80055; }
    .banner-armador { display: flex; align-items: center; gap: 16px; margin-top: 20px; padding: 16px 20px; background: #12294d; color: #fff; border-radius: 10px; text-decoration: none; }
    .banner-armador span { font-size: 28px; }
    .banner-armador div { flex: 1; }
    .banner-armador strong { display: block; }
    .banner-armador small { color: #cfd8e6; }
    .banner-armador b { color: #f5b800; white-space: nowrap; }
    .add { margin-top: auto; }
  `],
})
export class InicioComponent implements OnInit {
  private api = inject(ApiService);
  private ruta = inject(ActivatedRoute);
  private router = inject(Router);
  private carrito = inject(CarritoService);

  productos: Producto[] = [];
  categorias: Categoria[] = [];
  busqueda = '';
  categoriaActiva = '';
  cargando = true;
  error = '';
  agregado = '';

  ngOnInit(): void {
    this.api.categorias().subscribe({ next: (c) => (this.categorias = c) });
    // La búsqueda y la categoría vienen en la URL: /?q=tablero  o  /?categoria=tableros
    this.ruta.queryParamMap.subscribe((params) => {
      this.busqueda = params.get('q') ?? '';
      this.categoriaActiva = params.get('categoria') ?? '';
      this.cargar();
    });
  }

  cargar(): void {
    this.cargando = true;
    this.error = '';
    this.api.productos(this.busqueda, this.categoriaActiva).subscribe({
      next: (p) => { this.productos = p; this.cargando = false; },
      error: () => { this.error = 'No se pudo conectar con la API.'; this.cargando = false; },
    });
  }

  filtrar(slug: string): void {
    const categoria = this.categoriaActiva === slug ? null : slug;
    this.router.navigate(['/'], { queryParams: categoria ? { categoria } : {} });
  }

  nombreCategoria(): string {
    return this.categorias.find((c) => c.slug === this.categoriaActiva)?.nombre ?? '';
  }

  descuento(p: Producto): number {
    return p.precio_anterior ? Math.round((1 - p.precio / p.precio_anterior) * 100) : 0;
  }

  disponible(p: Producto): boolean {
    return p.stock > 0 || !!p.a_pedido_dias;
  }

  agregar(p: Producto): void {
    this.carrito.agregar(p);
    this.agregado = p.sku;
    setTimeout(() => { if (this.agregado === p.sku) this.agregado = ''; }, 1500);
  }
}
