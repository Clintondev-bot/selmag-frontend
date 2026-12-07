import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { CanActivateFn, Router } from '@angular/router';
import { Sesion, Usuario } from './modelos';

const CLAVE = 'selmag.sesion';

// Guarda la sesión del usuario (token + datos) en el navegador
@Injectable({ providedIn: 'root' })
export class SesionService {
  private sesion = signal<Sesion | null>(leer());

  readonly usuario = computed<Usuario | null>(() => this.sesion()?.usuario ?? null);
  readonly token = computed(() => this.sesion()?.token ?? null);
  readonly esAdmin = computed(() => this.usuario()?.rol === 'ADMIN');

  iniciar(sesion: Sesion): void {
    this.sesion.set(sesion);
    try { localStorage.setItem(CLAVE, JSON.stringify(sesion)); } catch { /* navegador sin almacenamiento */ }
  }

  cerrar(): void {
    this.sesion.set(null);
    try { localStorage.removeItem(CLAVE); } catch { /* sin almacenamiento */ }
  }
}

function leer(): Sesion | null {
  try {
    const guardada = localStorage.getItem(CLAVE);
    return guardada ? (JSON.parse(guardada) as Sesion) : null;
  } catch {
    return null;
  }
}

// Agrega "Authorization: Bearer <token>" a las llamadas a la API
// y cierra la sesión si el servidor dice que el token ya no es válido (401)
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const sesion = inject(SesionService);
  const token = sesion.token();
  if (token && req.url.startsWith('/api/')) {
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }
  return next(req).pipe(
    catchError((err: unknown) => {
      if (token && err instanceof HttpErrorResponse && err.status === 401) sesion.cerrar();
      return throwError(() => err);
    }),
  );
};

// Páginas que requieren sesión: si no hay, va a /ingresar y luego vuelve
export const requiereSesion: CanActivateFn = (_ruta, estado) => {
  const sesion = inject(SesionService);
  return sesion.usuario() ? true : inject(Router).createUrlTree(['/ingresar'], { queryParams: { volver: estado.url } });
};

// Páginas solo para el administrador
export const requiereAdmin: CanActivateFn = (_ruta, estado) => {
  const sesion = inject(SesionService);
  if (sesion.esAdmin()) return true;
  return inject(Router).createUrlTree(sesion.usuario() ? ['/'] : ['/ingresar'], { queryParams: { volver: estado.url } });
};
