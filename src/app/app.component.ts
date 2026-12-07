import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ApiService } from './servicios/api.service';
import { CarritoService } from './servicios/carrito.service';
import { SesionService } from './servicios/sesion.service';
import { Health } from './servicios/modelos';

// Estructura común de todas las páginas: barra superior, cabecera con
// buscador, carrito y cuenta, el contenido de la página y el pie.
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
  private api = inject(ApiService);
  private router = inject(Router);
  readonly carrito = inject(CarritoService);
  readonly sesion = inject(SesionService);

  health: Health | null = null;

  ngOnInit(): void {
    this.api.health().subscribe({
      next: (h) => (this.health = h),
      error: () => (this.health = { api: 'error', db: 'error' }),
    });
  }

  buscar(texto: string): void {
    const q = texto.trim();
    this.router.navigate(['/'], { queryParams: q ? { q } : {} });
  }

  salir(): void {
    this.sesion.cerrar();
    this.router.navigate(['/']);
  }
}
