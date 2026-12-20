import { defineConfig, devices } from '@playwright/test'

/**
 * Playwright arranca `astro preview` (el sitio ya compilado, no el de
 * desarrollo) y lo comprueba en escritorio y en móvil. Se prueba sobre el build
 * porque es lo que acaba en el servidor: el dev server sirve CSS y assets de
 * otra manera y esconde problemas reales.
 */
const PORT = 4321
const BASE_URL = `http://localhost:${PORT}`

export default defineConfig({
	testDir: './tests',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? 'github' : [['list']],

	use: {
		baseURL: BASE_URL,
		trace: 'retain-on-failure',
		screenshot: 'only-on-failure',
	},

	projects: [
		{ name: 'escritorio', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
		{ name: 'movil', use: { ...devices['Pixel 7'] } },
	],

	webServer: {
		command: 'npm run preview',
		url: BASE_URL,
		reuseExistingServer: !process.env.CI,
		timeout: 120_000,
	},
})
