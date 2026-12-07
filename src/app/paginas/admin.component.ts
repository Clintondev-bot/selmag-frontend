import { Component, OnInit, inject } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ApiService, mensajeError } from '../servicios/api.service';
import { ESTADOS, EstadoPedido, NOMBRE_ENTREGA, Pedido, Producto, Resumen } from '../servicios/modelos';

// Página 7: Panel de administración (solo rol ADMIN)
@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [DatePipe, DecimalPipe],
  template: `
    <h1>⚙️ Administración</h1>

    @if (resumen; as r) {
      <div class="metricas">
        <div class="panel"><small>Pedidos</small><strong>{{ r.pedidos }}</strong></div>
        <div class="panel"><small>Por atender</small><strong>{{ r.por_atender }}</strong></div>
        <div class="panel"><small>Ventas</small><strong>S/ {{ r.ventas | number: '1.2-2' }}</strong></div>
        <div class="panel"><small>Clientes</small><strong>{{ r.clientes }}</strong></div>
        <div class="panel"><small>Productos agotados</small><strong>{{ r.sin_stock }}</strong></div>
      </div>
    }

    <div class="pestanas">
      <button [class.activa]="vista === 'pedidos'" (click)="vista = 'pedidos'">Pedidos</button>
      <button [class.activa]="vista === 'productos'" (click)="vista = 'productos'">Productos y stock</button>
    </div>

    @if (mensaje) { <p class="exito">{{ mensaje }}</p> }
    @if (error) { <p class="error">{{ error }}</p> }

    @if (vista === 'pedidos') {
      @if (pedidos.length === 0) {
        <p class="muted">Todavía no hay pedidos.</p>
      } @else {
        <table class="tabla">
          <thead>
            <tr><th>#</th><th>Fecha</th><th>Cliente</th><th>Productos</th><th>Entrega</th><th class="num">Total</th><th>Estado</th></tr>
          </thead>
          <tbody>
            @for (p of pedidos; track p.id) {
              <tr>
                <td>{{ p.id }}</td>
                <td>{{ p.creado_en | date: 'dd/MM HH:mm' }}</td>
                <td>{{ p.cliente }}<br /><small class="muted">{{ p.cliente_email }}</small></td>
                <td>
                  @for (it of p.items; track it.sku) { <div>{{ it.cantidad }} × {{ it.nombre }}</div> }
                </td>
                <td>{{ nombreEntrega[p.metodo_entrega] }}<br /><small class="muted">{{ p.comprobante }}</small></td>
                <td class="num">S/ {{ p.total | number: '1.2-2' }}</td>
                <td>
                  <select (change)="cambiarEstado(p, $event)">
                    @for (e of estados; track e) { <option [value]="e" [selected]="e === p.estado">{{ e }}</option> }
                  </select>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }
    } @else {
      <table class="tabla">
        <thead>
          <tr><th>SKU</th><th>Producto</th><th>Categoría</th><th class="num">Precio (S/)</th><th class="num">Stock</th><th></th></tr>
        </thead>
        <tbody>
          @for (p of productos; track p.id) {
            <tr>
              <td>{{ p.sku }}</td>
              <td>{{ p.nombre }}</td>
              <td>{{ p.categoria }}</td>
              <td class="num"><input #precio type="number" min="0.1" step="0.1" [value]="p.precio" /></td>
              <td class="num"><input #stock type="number" min="0" step="1" [value]="p.stock" /></td>
              <td><button class="btn chico oscuro" (click)="guardarProducto(p, precio.value, stock.value)">Guardar</button></td>
            </tr>
          }
        </tbody>
      </table>
    }
  `,
  styles: [`
    .metricas { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 12px; margin-bottom: 20px; }
    .metricas .panel { padding: 14px 16px; }
    .metricas small { display: block; color: #6b7a90; font-size: 12px; }
    .metricas strong { font-size: 22px; color: #12294d; }
    .pestanas { display: flex; gap: 6px; margin-bottom: 14px; }
    .pestanas button { background: #fff; border: 1px solid #c9d3e1; border-radius: 6px; padding: 8px 16px; cursor: pointer; }
    .pestanas button.activa { background: #12294d; color: #fff; border-color: #12294d; }
    select { padding: 6px; border-radius: 6px; border: 1px solid #c9d3e1; }
  `],
})
export class AdminComponent implements OnInit {
  private api = inject(ApiService);
  readonly estados = ESTADOS;
  readonly nombreEntrega = NOMBRE_ENTREGA;

  vista: 'pedidos' | 'productos' = 'pedidos';
  resumen: Resumen | null = null;
  pedidos: Pedido[] = [];
  productos: Producto[] = [];
  mensaje = '';
  error = '';

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.api.resumen().subscribe({ next: (r) => (this.resumen = r), error: (e) => (this.error = mensajeError(e)) });
    this.api.pedidosAdmin().subscribe({ next: (p) => (this.pedidos = p), error: (e) => (this.error = mensajeError(e)) });
    this.api.productos().subscribe({ next: (p) => (this.productos = p) });
  }

  cambiarEstado(p: Pedido, evento: Event): void {
    const estado = (evento.target as HTMLSelectElement).value as EstadoPedido;
    this.avisar('', '');
    this.api.cambiarEstado(p.id, estado).subscribe({
      next: () => { this.avisar(`Pedido #${p.id} ahora está ${estado}.`); this.cargar(); },
      error: (e) => this.avisar('', mensajeError(e)),
    });
  }

  guardarProducto(p: Producto, precio: string, stock: string): void {
    this.avisar('', '');
    this.api.actualizarProducto(p.sku, { precio: Number(precio), stock: Number(stock) }).subscribe({
      next: (actualizado) => {
        this.productos = this.productos.map((x) => (x.sku === p.sku ? actualizado : x));
        this.avisar(`${p.sku} actualizado: S/ ${actualizado.precio.toFixed(2)}, ${actualizado.stock} en stock.`);
        this.api.resumen().subscribe({ next: (r) => (this.resumen = r) });
      },
      error: (e) => this.avisar('', mensajeError(e)),
    });
  }

  private avisar(mensaje: string, error = ''): void {
    this.mensaje = mensaje;
    this.error = error;
  }
}
