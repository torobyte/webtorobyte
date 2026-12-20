# Torobyte Web (Astro Estático)

Réplica moderna, segura y libre de WordPress de **torobyte.com**, integrando **Torobyte Remoto** (`remoto.torobyte.com`) con soporte completo de tema claro y oscuro.

## Seguridad frente a WordPress
- **100% HTML/CSS/JS estático:** sin PHP, sin base de datos, sin `wp-admin`, sin plugins vulnerables.
- **Todos los recursos locales:** logos, ilustraciones y portafolio viven en `public/images/`.
- **Headers endurecidos** en `public/_headers` (Cloudflare Pages) y `nginx.conf` (Docker).
- **Anti-spam:** Cloudflare Turnstile + honeypot en `/api/contact`.

## Desarrollo local
```bash
npm install
npm run dev
```

## Compilar producción
```bash
npm run build
```

## Despliegue recomendado: Cloudflare Pages
1. Conecta este repositorio en **Cloudflare Pages**.
2. Build command: `npm run build` · Output directory: `dist`.
3. Agrega las variables de `.env.example` en *Settings → Environment Variables*.
4. La función `functions/api/contact.ts` se activa automáticamente en `/api/contact`.

## Despliegue en Docker / Nginx
```bash
docker compose up -d --build
```
