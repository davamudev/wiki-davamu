// @ts-check
import { defineConfig } from 'astro/config'
import starlight from '@astrojs/starlight'
import { sidebar } from './src/sidebar.mjs'
import { envolverTablas } from './src/rehype/envolver-tablas.mjs'
import { placaImagenes } from './src/rehype/placa-imagenes.mjs'
import { idiomaEnElMarco } from './src/ec/idioma.mjs'

export default defineConfig({
  site: process.env.SITE_URL ?? 'http://IP_DEL_HOST:8080',
  server: { host: true, port: 4321 },
  markdown: {
    // Cada tabla sale envuelta en su propio contenedor de scroll: sin esto la
    // tabla es a la vez caja con borde y zona desplazable, y las filas más
    // estrechas que el contenedor dejaban el borde y la cabecera cortados a
    // media caja.
    // Y las imágenes con fondo transparente salen con una placa debajo: la
    // tinta de un logo no cambia con el tema, así que es el fondo el que tiene
    // que quedarse quieto. Ver src/rehype/placa-imagenes.mjs.
    rehypePlugins: [envolverTablas, placaImagenes],
  },
  integrations: [
    starlight({
      title: 'Wiki',
      expressiveCode: {
        plugins: [idiomaEnElMarco()],
      },
      head: [
        {
          tag: 'meta',
          attrs: { name: 'robots', content: 'noindex, nofollow' },
        },
      ],
      description:
        'Wiki personal de homelab, Linux, Plex, Windows, periféricos y descargas. Todo lo que merece la pena recordar, en un solo sitio.',
      defaultLocale: 'root',
      locales: { root: { label: 'Español', lang: 'es-ES' } },
      logo: { src: './src/assets/logo.svg', replacesTitle: false },
      favicon: '/favicon.svg',
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/Skjolberg' },
      ],
      editLink: undefined,
      lastUpdated: false,
      pagination: true,
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      customCss: [
        '@fontsource-variable/roboto/index.css',
        '@fontsource-variable/jetbrains-mono/index.css',
        './src/styles/theme.css',
      ],
      components: {
        Sidebar: './src/components/Sidebar.astro',
        PageTitle: './src/components/PageTitle.astro',
        Footer: './src/components/Footer.astro',
        ThemeSelect: './src/components/ThemeSelect.astro',
        Search: './src/components/Search.astro',
      },
      sidebar,
    }),
  ],
})
