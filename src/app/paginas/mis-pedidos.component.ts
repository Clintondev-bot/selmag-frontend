import { Component, OnInit, inject } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService, mensajeError } from '../servicios/api.service';
import { NOMBRE_ENTREGA, Pedido } from '../servicios/modelos';

// Página 6: Mis pedidos (historial y estado de cada pedido del cliente)
@Component({
  selector: 'app-mis-pedidos',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink],
  template: `
    <h1>📦 Mis pedidos</h1>
    @if (error) {
      <p class="error">{{ error }}</p>
    } @else if (!pedidos) {
      <p class="muted">Cargando…</p>
    } @else if (pedidos.length === 0) {
      <div class="panel">
        <p>Todavía no tienes pedidos.</p>
        <a class="btn" routerLink="/">Ir a la tienda</a>
      </div>
    } @else {
      @for (p of pedidos; track p.id) {
        <article class="panel pedido">
          <header>
            <strong>Pedido #{{ p.id }}</strong>
            <span class="muted">{{ p.creado_en | date: 'dd/MM/yyyy HH:mm' }}</span>
            <span class="estado {{ p.estado }}">{{ p.estado }}</span>
            <span class="total">S/ {{ p.total | number: '1.2-2' }}</span>
          </header>
          <div class="seguimiento">
            @for (paso of pasos; track paso; let i = $index) {
              <span [class.hecho]="avance(p) >= i">{{ paso }}</span>
            }
          </div>
          <table class="tabla">
            <thead><tr><th>Producto</th><th class="num">Cantidad</th><th class="num">Precio</th><th class="num">Desc.</th></tr></thead>
            <tbody>
              @for (it of p.items; track it.sku) {
                <tr>
                  <td>{{ it.nombre }} <small class="muted">· {{ it.sku }}</small></td>
                  <td class="num">{{ it.cantidad }}</td>
                  <td class="num">S/ {{ it.precio_unitario | number: '1.2-2' }}</td>
                  <td class="num">{{ it.descuento_pct ? it.descuento_pct + ' %' : '—' }}</td>
                </tr>
              }
            </tbody>
          </table>
          <p class="muted datos">
            {{ nombreEntrega[p.metodo_entrega] }}{{ p.direccion ? ': ' + p.direccion : '' }} ·
            {{ p.comprobante === 'FACTURA' ? 'Factura ' + (p.ruc ?? '') + ' – ' + (p.razon_social ?? '') : 'Boleta' }} ·
            Envío: {{ p.costo_envio ? 'S/ ' + p.costo_envio.toFixed(2) : 'gratis' }}
          </p>
        </article>
      }
    }
  `,
  styles: [`
    .pedido { margin-bottom: 16px; }
    .pedido header { display: flex; gap: 14px; align-items: center; flex-wrap: wrap; margin-bottom: 12px; }
    .pedido .total { margin-left: auto; font-weight: 700; color: #12294d; }
    .seguimiento { display: flex; gap: 6px; margin-bottom: 12px; flex-wrap: wrap; }
    .seguimiento span { flex: 1; min-width: 90px; text-align: center; font-size: 11px; padding: 5px; border-radius: 4px; background: #eef1f6; color: #8a96a8; }
    .seguimiento span.hecho { background: #12294d; color: #fff; }
    .datos { font-size: 12px; margin-bottom: 0; }
  `],
})
export class MisPedidosComponent implements OnInit {
  private api = inject(ApiService);
  readonly nombreEntrega = NOMBRE_ENTREGA;
  readonly pasos = ['Pendiente', 'Preparando', 'Enviado', 'Entregado'];

  pedidos: Pedido[] | null = null;
  error = '';

  ngOnInit(): void {
    this.api.misPedidos().subscribe({
      next: (p) => (this.pedidos = p),
      error: (e) => (this.error = mensajeError(e, 'No se pudieron cargar tus pedidos.')),
    });
  }

  // Posición del pedido en la barra de seguimiento (-1 si está cancelado)
  avance(p: Pedido): number {
    return ['PENDIENTE', 'PREPARANDO', 'ENVIADO', 'ENTREGADO'].indexOf(p.estado);
  }
}
