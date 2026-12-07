import { Component, OnInit, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService, mensajeError } from '../servicios/api.service';
import { CarritoService } from '../servicios/carrito.service';
import { SesionService } from '../servicios/sesion.service';
import { Comprobante, Cotizacion, MetodoEntrega, NOMBRE_ENTREGA, Pedido } from '../servicios/modelos';

// Página 5: Finalizar pedido (entrega, comprobante y confirmación)
@Component({
  selector: 'app-finalizar',
  standalone: true,
  imports: [DecimalPipe, FormsModule, RouterLink],
  template: `
    @if (pedido) {
      <div class="panel confirmado">
        <h1>✅ ¡Pedido #{{ pedido.id }} registrado!</h1>
        <p>Gracias, {{ sesion.usuario()?.nombre }}. Total pagado: <strong>S/ {{ pedido.total | number: '1.2-2' }}</strong>
          ({{ pedido.comprobante === 'FACTURA' ? 'factura' : 'boleta' }}, {{ nombreEntrega[pedido.metodo_entrega].toLowerCase() }}).</p>
        <p class="muted">Te avisaremos cuando cambie el estado. Puedes seguirlo en “Mis pedidos”.</p>
        <a class="btn" routerLink="/mis-pedidos">Ver mis pedidos</a>
        <a class="btn secundario" routerLink="/">Seguir comprando</a>
      </div>
    } @else if (carrito.items().length === 0) {
      <div class="panel">
        <p>No hay productos en el carrito.</p>
        <a class="btn" routerLink="/">Ver productos</a>
      </div>
    } @else {
      <h1>Finalizar pedido</h1>
      <div class="dos-columnas">
        <div>
          <div class="panel">
            <h2>1. ¿Cómo quieres recibirlo?</h2>
            <div class="opciones">
              @for (m of metodos; track m) {
                <label class="opcion" [class.elegida]="metodo === m">
                  <input type="radio" name="metodo" [value]="m" [ngModel]="metodo" (ngModelChange)="metodo = $event; cotizar()" />
                  {{ nombreEntrega[m] }} <small class="muted">· {{ textoCosto[m] }}</small>
                </label>
              }
            </div>
            @if (metodo !== 'RECOJO') {
              <label class="campo">Dirección de entrega
                <input name="direccion" [(ngModel)]="direccion" placeholder="Av. Arequipa 1234, Lince, Lima" />
              </label>
            } @else {
              <p class="muted">Recoge en nuestra tienda: Av. Argentina 1520, Cercado de Lima · Lun a sáb de 8:00 a 18:00.</p>
            }
          </div>

          <div class="panel">
            <h2>2. Comprobante de pago</h2>
            <div class="opciones">
              <label class="opcion" [class.elegida]="comprobante === 'BOLETA'">
                <input type="radio" name="comprobante" value="BOLETA" [(ngModel)]="comprobante" /> Boleta
              </label>
              <label class="opcion" [class.elegida]="comprobante === 'FACTURA'">
                <input type="radio" name="comprobante" value="FACTURA" [(ngModel)]="comprobante" /> Factura
              </label>
            </div>
            @if (comprobante === 'FACTURA') {
              <label class="campo">RUC
                <input name="ruc" [(ngModel)]="ruc" maxlength="11" placeholder="20123456789" />
              </label>
              <label class="campo">Razón social
                <input name="razon" [(ngModel)]="razonSocial" placeholder="Mi Empresa SAC" />
              </label>
            }
          </div>
        </div>

        <aside class="panel">
          <h2>Resumen del pedido</h2>
          @for (l of cotizacion?.lineas ?? []; track l.sku) {
            <div class="resumen-linea">
              <span>{{ l.cantidad }} × {{ l.nombre }} @if (l.descuento_pct) { <b class="desc">-{{ l.descuento_pct }}%</b> }</span>
              <span>S/ {{ l.importe | number: '1.2-2' }}</span>
            </div>
          }
          <div class="resumen-linea"><span>Subtotal</span><span>S/ {{ (cotizacion?.subtotal ?? 0) | number: '1.2-2' }}</span></div>
          <div class="resumen-linea"><span>Envío</span>
            <span>{{ textoEnvio() }}</span></div>
          <div class="resumen-linea total"><span>Total</span><span>S/ {{ (cotizacion?.total ?? 0) | number: '1.2-2' }}</span></div>

          @if (error) { <p class="error">{{ error }}</p> }
          <button class="btn bloque" [disabled]="enviando || !cotizacion" (click)="confirmar()">
            {{ enviando ? 'Registrando…' : 'Confirmar pedido' }}
          </button>
          <a class="volver" routerLink="/carrito">← Volver al carrito</a>
        </aside>
      </div>
    }
  `,
  styles: [`
    .panel + .panel { margin-top: 16px; }
    h2 { margin-top: 0; }
    .bloque { width: 100%; margin-top: 12px; }
    .desc { color: #1f8a4c; font-size: 11px; }
    .volver { display: block; text-align: center; margin-top: 10px; font-size: 13px; }
    .confirmado .btn { margin-right: 8px; }
  `],
})
export class FinalizarComponent implements OnInit {
  private api = inject(ApiService);
  readonly carrito = inject(CarritoService);
  readonly sesion = inject(SesionService);

  readonly metodos: MetodoEntrega[] = ['RECOJO', 'LIMA', 'PROVINCIA'];
  readonly nombreEntrega = NOMBRE_ENTREGA;
  readonly textoCosto: Record<MetodoEntrega, string> = {
    RECOJO: 'gratis', LIMA: 'S/ 15, gratis desde S/ 500', PROVINCIA: 'S/ 35',
  };

  metodo: MetodoEntrega = 'RECOJO';
  comprobante: Comprobante = 'BOLETA';
  direccion = '';
  ruc = '';
  razonSocial = '';
  cotizacion: Cotizacion | null = null;
  pedido: Pedido | null = null;
  error = '';
  enviando = false;

  ngOnInit(): void {
    this.cotizar();
  }

  textoEnvio(): string {
    const costo = this.cotizacion?.costo_envio ?? 0;
    return costo > 0 ? `S/ ${costo.toFixed(2)}` : 'Gratis';
  }

  private items(): { sku: string; cantidad: number }[] {
    return this.carrito.items().map((i) => ({ sku: i.sku, cantidad: i.cantidad }));
  }

  cotizar(): void {
    if (!this.carrito.items().length) return;
    this.api.cotizar(this.items(), this.metodo).subscribe({
      next: (c) => { this.cotizacion = c; this.error = ''; },
      error: (e) => { this.cotizacion = null; this.error = mensajeError(e); },
    });
  }

  confirmar(): void {
    this.error = '';
    this.enviando = true;
    this.api.crearPedido({
      items: this.items(),
      metodo_entrega: this.metodo,
      comprobante: this.comprobante,
      direccion: this.direccion,
      ruc: this.ruc,
      razon_social: this.razonSocial,
    }).subscribe({
      next: (p) => { this.pedido = p; this.carrito.vaciar(); this.enviando = false; },
      error: (e) => { this.error = mensajeError(e, 'No se pudo registrar el pedido.'); this.enviando = false; },
    });
  }
}
