# selmag-frontend · Capa de presentación

Tienda web de **SELMAG** con **Angular 18**, servida por **Nginx 1.27**.
Nginx también hace de proxy inverso: las llamadas a `/api/` van al contenedor `backend` (repositorio `selmag-backend`) por la red interna de Docker.

## Organización del código

```
selmag-frontend/
├── src/
│   ├── main.ts                     # Arranque: router, HttpClient e interceptor de sesión
│   ├── styles.css                  # Estilos compartidos (botones, tablas, formularios)
│   └── app/
│       ├── app.component.*         # Estructura común: cabecera, buscador, menú, pie
│       ├── app.routes.ts           # Rutas de las 8 páginas (carga diferida)
│       ├── servicios/
│       │   ├── api.service.ts      # Todas las llamadas HTTP a /api
│       │   ├── sesion.service.ts   # Sesión del usuario, interceptor y guardas de ruta
│       │   ├── carrito.service.ts  # Carrito guardado en el navegador
│       │   └── modelos.ts          # Tipos de datos
│       └── paginas/
│           ├── inicio.component.ts       # /             Catálogo, categorías y búsqueda
│           ├── producto.component.ts     # /producto/:sku Detalle de producto
│           ├── carrito.component.ts      # /carrito       Carrito con descuento por volumen
│           ├── ingresar.component.ts     # /ingresar      Ingresar o crear cuenta
│           ├── finalizar.component.ts    # /finalizar     Entrega, comprobante y confirmación 🔒
│           ├── mis-pedidos.component.ts  # /mis-pedidos   Historial y seguimiento 🔒
│           ├── armador.component.ts      # /armador       Armador de tablero (kits)
│           └── admin.component.ts        # /admin         Panel de administración 🔑
├── nginx.conf          # Servidor web + proxy /api/ → backend:3000
├── proxy.conf.json     # Proxy para desarrollo local (ng serve)
├── Dockerfile          # Etapa 1: ng build · Etapa 2: Nginx
└── azure-pipelines.yml # CI/CD: Build + prueba de humo → Deploy
```

🔒 requiere sesión · 🔑 requiere rol administrador (`admin@selmag.pe`)

## Desarrollo local

```bash
npm install
npm start        # http://localhost:4200 (redirige /api a localhost:3000)
```

## Pipeline

1. **Build**: `docker build` compila Angular en modo producción. Si hay errores de TypeScript, el pipeline se detiene.
2. **Prueba de humo**: arranca la imagen y comprueba que sirve `index.html` y que las rutas de Angular funcionan.
3. **Deploy**: reemplaza el contenedor `selmag-web` y comprueba la página y el proxy `/api/`.
