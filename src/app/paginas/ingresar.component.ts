import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService, mensajeError } from '../servicios/api.service';
import { SesionService } from '../servicios/sesion.service';
import { Sesion } from '../servicios/modelos';

// Página 4: Ingresar o crear cuenta
@Component({
  selector: 'app-ingresar',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="caja panel">
      <div class="pestanas">
        <button [class.activa]="modo === 'login'" (click)="cambiar('login')">Ingresar</button>
        <button [class.activa]="modo === 'registro'" (click)="cambiar('registro')">Crear cuenta</button>
      </div>

      <form (ngSubmit)="enviar()">
        @if (modo === 'registro') {
          <label class="campo">Nombre completo
            <input name="nombre" [(ngModel)]="nombre" autocomplete="name" required />
          </label>
          <label class="campo">Teléfono (opcional)
            <input name="telefono" [(ngModel)]="telefono" autocomplete="tel" />
          </label>
        }
        <label class="campo">Correo electrónico
          <input name="email" type="email" [(ngModel)]="email" autocomplete="email" required />
        </label>
        <label class="campo">Contraseña
          <input name="password" type="password" [(ngModel)]="password"
                 [attr.autocomplete]="modo === 'login' ? 'current-password' : 'new-password'" required />
          @if (modo === 'registro') { <small class="muted">Mínimo 6 caracteres.</small> }
        </label>

        @if (error) { <p class="error">{{ error }}</p> }

        <button class="btn bloque" type="submit" [disabled]="enviando">
          {{ enviando ? 'Un momento…' : (modo === 'login' ? 'Ingresar' : 'Crear mi cuenta') }}
        </button>
      </form>

      @if (modo === 'login') {
        <p class="muted pie">¿Eres nuevo? <a href="" (click)="$event.preventDefault(); cambiar('registro')">Crea tu cuenta</a> para comprar y seguir tus pedidos.</p>
      }
    </div>
  `,
  styles: [`
    .caja { max-width: 420px; margin: 20px auto; }
    .pestanas { display: flex; margin-bottom: 18px; border-bottom: 1px solid #e2e7ef; }
    .pestanas button { flex: 1; background: none; border: 0; padding: 10px; font-size: 15px; cursor: pointer; color: #6b7a90; border-bottom: 3px solid transparent; }
    .pestanas button.activa { color: #12294d; font-weight: 600; border-bottom-color: #f5b800; }
    .bloque { width: 100%; }
    .pie { font-size: 13px; text-align: center; margin-top: 16px; }
  `],
})
export class IngresarComponent {
  private api = inject(ApiService);
  private sesion = inject(SesionService);
  private router = inject(Router);
  private ruta = inject(ActivatedRoute);

  modo: 'login' | 'registro' = 'login';
  nombre = '';
  telefono = '';
  email = '';
  password = '';
  error = '';
  enviando = false;

  cambiar(modo: 'login' | 'registro'): void {
    this.modo = modo;
    this.error = '';
  }

  enviar(): void {
    this.error = '';
    this.enviando = true;
    const peticion = this.modo === 'login'
      ? this.api.login(this.email, this.password)
      : this.api.registro({ nombre: this.nombre, email: this.email, password: this.password, telefono: this.telefono });

    peticion.subscribe({
      next: (s: Sesion) => {
        this.sesion.iniciar(s);
        const volver = this.ruta.snapshot.queryParamMap.get('volver');
        this.router.navigateByUrl(volver || (s.usuario.rol === 'ADMIN' ? '/admin' : '/'));
      },
      error: (e) => {
        this.error = mensajeError(e, 'No se pudo ingresar.');
        this.enviando = false;
      },
    });
  }
}
