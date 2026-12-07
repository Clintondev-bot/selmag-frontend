# selmag-frontend · Capa de presentación

Tienda web de **SELMAG** con **Angular 18**, servida por **Nginx 1.27**.
Nginx también hace de proxy inverso: las llamadas a `/api/` van al contenedor `backend` (repositorio `selmag-backend`) por la red interna de Docker.

## Organización del código

```
selmag-frontend/
├── src/
│   ├── index.html
│   ├── main.ts
│   ├── styles.css
│   └── app/
│       ├── app.component.ts / .html / .css   # Pantalla principal (catálogo)
│       └── producto.service.ts               # Llamadas HTTP a /api
├── nginx.conf          # Servidor web + proxy /api/ → backend:3000
├── proxy.conf.json     # Proxy para desarrollo local (ng serve)
├── Dockerfile          # Etapa 1: ng build · Etapa 2: Nginx
└── azure-pipelines.yml # CI/CD: Build + prueba de humo → Deploy en vm-selmag
```

## Desarrollo local

```bash
npm install
npm start        # http://localhost:4200 (redirige /api a localhost:3000)
```

## Pipeline

1. **Build**: `docker build` compila Angular en modo producción. Si hay errores de TypeScript, el pipeline se detiene.
2. **Prueba de humo**: arranca la imagen y comprueba que sirve `index.html` y que las rutas de Angular funcionan.
3. **Deploy**: reemplaza el contenedor `selmag-web` y comprueba la página y el proxy `/api/`.
