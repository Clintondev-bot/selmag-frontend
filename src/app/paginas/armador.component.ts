import { Component, OnInit, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService, mensajeError } from '../servicios/api.service';
import { CarritoService } from '../servicios/carrito.service';
import { Kit } from '../servicios/modelos';

// Página 8: Armador de tablero. El cliente elige su tipo de instalación
// y agrega al carrito el kit completo de componentes sugeridos.
@Component({
  selector: 'app-armador',
  standalone: true,
  imports: [DecimalPipe, RouterLink],
  template: `
    <h1>🔧 Armador de tablero</h1>
    <p class="muted">Elige el tipo de instalación y te sugerimos todos los componentes del tablero.
      Luego puedes ajustar las cantidades en el carrito.</p>

    @if (error) { <p class="error">{{ error }}</p> }

    <div class="tipos">
      @for (k of kits; track k.id) {
        <button class="tipo" [class.elegido]="elegido?.id === k.id" (click)="elegir(k)">
          <span class="icono">{{ iconos[k.id] || '⚡' }}</span>
          <strong>{{ k.nombre }}</strong>
          <small>{{ k.descripcion }}</small>
          <b>desde S/ {{ k.total | number: '1.2-2' }}</b>
        </button>
      }
    </div>

    @if (elegido; as kit) {
      <div class="panel">
        <h2>Kit sugerido: {{ kit.nombre }}</h2>
        <table class="tabla">
          <thead><tr><th>Componente</th><th>Para qué sirve</th><th class="num">Cantidad</th><th class="num">Precio</th></tr></thead>
          <tbody>
            @for (it of kit.items; track it.sku) {
              <tr>
                <td><a [routerLink]="['/producto', it.sku]">{{ it.nombre }}</a></td>
                <td>{{ it.uso }}</td>
                <td class="num">{{ it.cantidad }}</td>
                <td class="num">S/ {{ it.precio | number: '1.2-2' }}</td>
              </tr>
            }
          </tbody>
        </table>
        <div class="acciones">
          <span>Total del kit (con descuento por volumen): <strong>S/ {{ kit.total | number: '1.2-2' }}</strong></span>
          <button class="btn" (click)="agregarKit(kit)">Agregar todo al carrito</button>
        </div>
        @if (agregado) {
          <p class="exito">Se agregaron {{ kit.items.length }} productos al carrito. <a routerLink="/carrito">Ver carrito →</a></p>
        }
        <p class="muted nota">Sugerencia referencial. Para instalaciones mayores consulta con un electricista colegiado.</p>
      </div>
    }
  `,
  styles: [`
    .tipos { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 14px; margin-bottom: 20px; }
    .tipo { background: #fff; border: 1px solid #e2e7ef; border-radius: 10px; padding: 18px; text-align: left; cursor: pointer; display: flex; flex-direction: column; gap: 6px; }
    .tipo.elegido { border-color: #f5b800; box-shadow: 0 0 0 2px #f5b80055; }
    .tipo .icono { font-size: 28px; }
    .tipo strong { color: #12294d; font-size: 16px; }
    .tipo small { color: #6b7a90; }
    .tipo b { color: #12294d; margin-top: 4px; }
    .acciones { display: flex; justify-content: space-between; align-items: center; margin-top: 14px; gap: 12px; flex-wrap: wrap; }
    .nota { font-size: 12px; }
  `],
})
export class ArmadorComponent implements OnInit {
  private api = inject(ApiService);
  private carrito = inject(CarritoService);

  readonly iconos: Record<string, string> = { vivienda: '🏠', comercio: '🏪', taller: '🏭' };
  kits: Kit[] = [];
  elegido: Kit | null = null;
  agregado = false;
  error = '';

  ngOnInit(): void {
    this.api.kits().subscribe({
      next: (k) => (this.kits = k),
      error: (e) => (this.error = mensajeError(e, 'No se pudieron cargar los kits.')),
    });
  }

  elegir(kit: Kit): void {
    this.elegido = kit;
    this.agregado = false;
  }

  agregarKit(kit: Kit): void {
    for (const it of kit.items) this.carrito.agregar(it, it.cantidad);
    this.agregado = true;
  }
}
