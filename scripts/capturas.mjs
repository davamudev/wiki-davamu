/**
 * Capturas de la wiki con Playwright, en escritorio y en móvil, tema claro y
 * oscuro. Sirve para revisar el diseño de un vistazo sin ir página por página.
 *
 * Requiere el sitio compilado y servido:
 *   npm run build && npm run preview
 *   node scripts/capturas.mjs [url-base]
 *
 * Las imágenes se dejan en screenshots/ (ignorada por git).
 */
import { chromium, devices } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const outDir = resolve(here, '../screenshots')
const baseURL = process.argv[2] ?? 'http://localhost:4321'

const RUTAS = [
	{ ruta: '/', nombre: 'portada' },
	{ ruta: '/linux/configuracion/', nombre: 'linux' },
	{ ruta: '/docker/instalacion/', nombre: 'docker-instalacion' },
	{ ruta: '/perifericos/teclados-comparativa/', nombre: 'comparativa' },
	{ ruta: '/guia/contribuir/', nombre: 'contribuir' },
]

const VISTAS = [
	{ nombre: 'escritorio', opciones: { viewport: { width: 1440, height: 900 } } },
	{ nombre: 'movil', opciones: devices['Pixel 7'] },
]

mkdirSync(outDir, { recursive: true })

const navegador = await chromium.launch()

for (const vista of VISTAS) {
	for (const tema of ['dark', 'light']) {
		const contexto = await navegador.newContext({
			...vista.opciones,
			colorScheme: tema,
			deviceScaleFactor: 2,
		})
		const page = await contexto.newPage()

		for (const { ruta, nombre } of RUTAS) {
			await page.goto(`${baseURL}${ruta}`, { waitUntil: 'networkidle' })
			// El conmutador de tema escribe data-theme; se fuerza para que la
			// captura no dependa de lo que hubiera guardado en localStorage.
			await page.evaluate((t) => {
				document.documentElement.dataset.theme = t
			}, tema)
			await page.waitForTimeout(250)

			const archivo = `${nombre}-${vista.nombre}-${tema}.png`
			await page.screenshot({ path: resolve(outDir, archivo), fullPage: false })
			console.log(`✓ ${archivo}`)
		}

		await contexto.close()
	}
}

await navegador.close()
console.log(`\nCapturas en ${outDir}`)
