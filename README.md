<div align="center">

<img src="src/assets/logo.svg" alt="" width="72" />

# Wiki

Notas de homelab: servidor, contenedores, media y escritorio.

[![Astro](https://img.shields.io/badge/Astro-5-BC52EE?logo=astro&logoColor=white)](https://astro.build)
[![Starlight](https://img.shields.io/badge/Starlight-0.36-0ea5e9?logo=astro&logoColor=white)](https://starlight.astro.build)
[![Playwright](https://img.shields.io/badge/Playwright-1.56-2EAD33?logo=playwright&logoColor=white)](https://playwright.dev)

[wiki.davamu.dev](https://wiki.davamu.dev)

</div>

## Contenido

| Sección | Temas |
| --- | --- |
| **Linux** | Red, arranque, comandos, discos, monitorización, SAI |
| **Docker** | Instalación, uso, Caddy, Nginx Proxy Manager, Cloudflare Tunnel, Samba, Pterodactyl |
| **Plex** | Servidor, cliente, FileBot, FFmpeg, scripts, Tautulli |
| **Windows** | Sonido y DAC, panel de NVIDIA |
| **Periféricos** | Teclados magnéticos y comparativa |
| **Descargas** | eMule |
| **Desarrollo** | Publicar en Maven Central |

## Stack

- **Astro + Starlight** — Markdown/MDX a HTML estático, sin backend.
- **Pagefind** — búsqueda indexada en el build.
- **Tema propio** — claro y oscuro, Roboto y JetBrains Mono autoalojadas.
- **Playwright** — tests visuales en escritorio y móvil.

## Desarrollo

```bash
npm install
npm run dev            # http://localhost:4321
```

| Comando | |
| --- | --- |
| `npm run build` | Sitio estático, índice de búsqueda y sitemap en `dist/` |
| `npm run preview` | Sirve `dist/` |
| `npm run check` | Tipos de Astro |
| `npm run test:visual` | Playwright sobre el build |

`SITE_URL` fija la URL canónica y el sitemap:

```bash
SITE_URL=https://wiki.davamu.dev npm run build
```

## Estructura

```
src/
├── content/docs/   Páginas, una carpeta por sección
├── components/     Overrides de Starlight y componentes propios
├── styles/         Sistema de diseño
├── rehype/         Plugins de Markdown
├── ec/             Plugin de Expressive Code
└── sidebar.mjs     Navegación y tarjetas de la portada
public/img/         Imágenes por sección
tests/              Suite de Playwright
```
