import { test, expect, type Page } from '@playwright/test'

/**
 * Comprobaciones que se ejecutan en los dos proyectos definidos en
 * playwright.config.ts: escritorio (1440×900) y móvil (Pixel 7, 412×915).
 *
 * Lo que se busca aquí no es "que se vea bonito" —para eso están las capturas—
 * sino los fallos que rompen la wiki de verdad: desbordes horizontales, enlaces
 * rotos entre páginas, la navegación inaccesible en móvil y el buscador caído.
 */

/** Páginas que deben renderizar sí o sí. */
const PAGINAS = [
	// La portada solo lista las secciones: no hay hero ni tarjetas sueltas.
	{ ruta: '/', titulo: 'Secciones' },
	{ ruta: '/linux/configuracion/', titulo: 'Configuración del sistema' },
	{ ruta: '/linux/comandos/', titulo: 'Comandos esenciales' },
	{ ruta: '/linux/discos/', titulo: 'Discos y almacenamiento' },
	{ ruta: '/linux/monitorizacion/', titulo: 'Monitorización' },
	{ ruta: '/linux/sai/', titulo: 'SAI y NUT' },
	{ ruta: '/docker/instalacion/', titulo: 'Instalar Docker' },
	{ ruta: '/docker/uso/', titulo: 'Uso diario' },
	{ ruta: '/docker/caddy/', titulo: 'Caddy' },
	{ ruta: '/docker/cloudflare-tunnel/', titulo: 'Cloudflare Tunnel' },
	{ ruta: '/docker/nginx-proxy-manager/', titulo: 'Nginx Proxy Manager' },
	{ ruta: '/docker/samba/', titulo: 'Samba' },
	{ ruta: '/docker/pterodactyl/', titulo: 'Pterodactyl' },
	{ ruta: '/plex/servidor/', titulo: 'Servidor' },
	{ ruta: '/plex/cliente/', titulo: 'Cliente' },
	{ ruta: '/plex/filebot/', titulo: 'FileBot — expresiones' },
	{ ruta: '/plex/scripts-admin/', titulo: 'Scripts de administración' },
	{ ruta: '/plex/scripts-archivos/', titulo: 'Scripts de archivos' },
	{ ruta: '/plex/conversion-ffmpeg/', titulo: 'Conversión con FFmpeg' },
	{ ruta: '/plex/tautulli/', titulo: 'Tautulli' },
	{ ruta: '/windows/sonido/', titulo: 'Sonido y DAC' },
	{ ruta: '/windows/nvidia/', titulo: 'NVIDIA' },
	{ ruta: '/perifericos/teclados/', titulo: 'Teclados magnéticos' },
	{ ruta: '/perifericos/teclados-comparativa/', titulo: 'Comparativa de modelos' },
	{ ruta: '/descargas/emule/', titulo: 'eMule' },
	{ ruta: '/desarrollo/maven-central/', titulo: 'Publicar en Maven Central' },
]

/** Ancho del documento menos el del viewport: si es > 1 px, hay desborde. */
async function desbordeHorizontal(page: Page) {
	return page.evaluate(() => {
		const doc = document.documentElement
		return doc.scrollWidth - doc.clientWidth
	})
}

/**
 * Abre el panel de navegación en móvil. Se localiza por el custom element de
 * Starlight y no por el texto del botón: su aria-label está traducido («Menú»),
 * y buscarlo por nombre ata el test al idioma de la interfaz.
 */
async function abrirMenuMovil(page: Page) {
	// El botón existe en el HTML antes de que su custom element se registre; si
	// se pulsa antes, el clic se pierde y el panel no se abre.
	await page.waitForFunction(() => !!customElements.get('starlight-menu-button'))

	// aria-expanded lo lleva el custom element, no el <button> de dentro.
	const conmutador = page.locator('starlight-menu-button')
	await conmutador.locator('button').click()
	await expect(conmutador).toHaveAttribute('aria-expanded', 'true')
}

test.describe('Renderizado de páginas', () => {
	for (const { ruta, titulo } of PAGINAS) {
		test(`${ruta} carga y muestra su título`, async ({ page }) => {
			const respuesta = await page.goto(ruta)
			expect(respuesta?.status(), `${ruta} debería responder 200`).toBe(200)
			await expect(page.locator('h1#_top')).toHaveText(titulo)
		})
	}
})

test.describe('Pie de página', () => {
	test('solo muestra el copyright, con el año en curso', async ({ page }) => {
		await page.goto('/linux/comandos/')
		// El año lo pone un script en el navegador: con el reloj en otro año, el
		// pie tiene que seguirlo aunque el build sea de antes.
		await page.clock.setFixedTime(new Date('2031-06-15T12:00:00'))
		await page.reload()
		await expect(page.locator('.w-footer')).toHaveText('© 2031 davamu.dev')
	})
})

test.describe('Responsive', () => {
	// La comparativa de teclados es la página más ancha de la wiki: si algo va a
	// desbordar, es esa tabla de dieciséis columnas.
	const CRITICAS = [
		'/',
		'/perifericos/teclados-comparativa/',
		'/docker/pterodactyl/',
		'/plex/tautulli/',
	]

	for (const ruta of CRITICAS) {
		test(`${ruta} no provoca scroll horizontal`, async ({ page }) => {
			await page.goto(ruta)
			await page.waitForLoadState('networkidle')
			const desborde = await desbordeHorizontal(page)
			expect(desborde, `${ruta} desborda ${desborde}px`).toBeLessThanOrEqual(1)
		})
	}

	test('las tablas anchas se desplazan dentro de su caja', async ({ page }) => {
		await page.goto('/perifericos/teclados-comparativa/')
		// El scroll vive en el contenedor que pone src/rehype/envolver-tablas.mjs,
		// no en la propia tabla.
		const caja = page.locator('.w-table').last()
		await expect(caja).toBeVisible()

		// La tabla es más ancha que su contenedor pero se desplaza sola, sin
		// arrastrar al documento con ella.
		const { scrollWidth, clientWidth } = await caja.evaluate((el) => ({
			scrollWidth: el.scrollWidth,
			clientWidth: el.clientWidth,
		}))
		expect(scrollWidth).toBeGreaterThan(clientWidth)
		expect(await desbordeHorizontal(page)).toBeLessThanOrEqual(1)
	})

	test('las imágenes no se salen del contenido', async ({ page }) => {
		await page.goto('/perifericos/teclados/')
		await page.waitForLoadState('networkidle')

		const anchoViewport = page.viewportSize()?.width ?? 0
		const anchos = await page
			.locator('.sl-markdown-content img')
			.evaluateAll((imgs) => imgs.map((img) => img.getBoundingClientRect().width))

		expect(anchos.length).toBeGreaterThan(0)
		for (const ancho of anchos) {
			expect(ancho).toBeLessThanOrEqual(anchoViewport)
		}
	})
})

test.describe('Navegación', () => {
	test('la barra lateral lista todas las secciones', async ({ page, isMobile }) => {
		await page.goto('/linux/configuracion/')

		if (isMobile) {
			await abrirMenuMovil(page)
		}

		const nav = page.locator('nav.w-sidebar')
		await expect(nav).toBeVisible()

		for (const seccion of ['Linux', 'Docker', 'Plex', 'Windows', 'Periféricos', 'Descargas', 'Desarrollo']) {
			await expect(nav.locator('.w-group__label', { hasText: seccion }).first()).toBeVisible()
		}
	})

	test('la página actual queda marcada en la barra lateral', async ({ page, isMobile }) => {
		await page.goto('/docker/caddy/')

		if (isMobile) {
			await abrirMenuMovil(page)
		}

		const activo = page.locator('nav.w-sidebar a[aria-current="page"]')
		await expect(activo).toHaveCount(1)
		await expect(activo).toHaveText('Caddy')
	})

	test('las tarjetas de la portada llevan a su sección', async ({ page }) => {
		await page.goto('/')
		await page.locator('.w-card', { hasText: 'Docker' }).first().click()
		await expect(page).toHaveURL(/\/docker\//)
	})

	test('los enlaces internos del contenido no están rotos', async ({ page, request }) => {
		await page.goto('/linux/configuracion/')
		const hrefs = await page
			.locator('.sl-markdown-content a[href^="/"]')
			.evaluateAll((links) => links.map((a) => a.getAttribute('href')!))

		expect(hrefs.length).toBeGreaterThan(0)
		for (const href of hrefs) {
			const respuesta = await request.get(href.split('#')[0])
			expect(respuesta.status(), `${href} está roto`).toBe(200)
		}
	})
})

test.describe('Tema', () => {
	test('el conmutador claro/oscuro cambia el fondo', async ({ page }) => {
		await page.goto('/')

		const fondo = () =>
			page.evaluate(() => getComputedStyle(document.body).backgroundColor)

		const inicial = await fondo()

		await page.evaluate(() => {
			document.documentElement.dataset.theme = 'light'
		})
		const claro = await fondo()

		await page.evaluate(() => {
			document.documentElement.dataset.theme = 'dark'
		})
		const oscuro = await fondo()

		expect(claro).not.toBe(oscuro)
		expect([claro, oscuro]).toContain(inicial)
	})

	test('el acento naranja está aplicado', async ({ page }) => {
		await page.goto('/')
		const acento = await page.evaluate(() =>
			getComputedStyle(document.documentElement).getPropertyValue('--sl-color-accent').trim()
		)
		expect(acento).toBe('#e8410f')
	})
})

test.describe('Buscador', () => {
	test('el índice de Pagefind está publicado', async ({ request }) => {
		const respuesta = await request.get('/pagefind/pagefind.js')
		expect(respuesta.status()).toBe(200)
	})

	test('sugiere mientras se escribe, sin abrir ningún diálogo', async ({ page }) => {
		await page.goto('/linux/comandos/')
		await page.waitForFunction(() => !!customElements.get('wiki-search'))

		const panel = page.locator('.w-search__panel')
		await expect(panel).toBeHidden()

		await page.locator('.w-search__input').fill('docker')
		await expect(panel.locator('.w-search__pagina').first()).toBeVisible({ timeout: 10_000 })

		// La gracia es que no vuelva el modal a pantalla completa. Se comprueba
		// que el buscador no traiga <dialog> propio y que ninguno esté abierto:
		// contar todos los <dialog> de la página ya no vale, porque el visor de
		// imágenes deja el suyo cerrado en el pie de cada página.
		expect(await page.locator('.w-search dialog, site-search dialog').count()).toBe(0)
		expect(await page.locator('dialog[open]').count()).toBe(0)

		// Y que el resaltado del extracto llegue como <mark>, no como texto.
		expect(await panel.locator('mark').count()).toBeGreaterThan(0)

		// Un resultado lleva a su página.
		const destino = await panel.locator('.w-search__pagina').first().getAttribute('href')
		expect(destino).toMatch(/^\//)
	})

	test('la equis de limpiar solo aparece con algo escrito', async ({ page }) => {
		await page.goto('/')
		await page.waitForFunction(() => !!customElements.get('wiki-search'))

		const equis = page.locator('.w-search__clear')
		await expect(equis).toBeHidden()

		await page.locator('.w-search__input').fill('docker')
		await expect(equis).toBeVisible()

		await equis.click()
		await expect(page.locator('.w-search__input')).toHaveValue('')
		await expect(equis).toBeHidden()
		await expect(page.locator('.w-search__panel')).toBeHidden()
	})

	test('se recorre con el teclado y se cierra con Escape', async ({ page }) => {
		await page.goto('/linux/comandos/')
		await page.waitForFunction(() => !!customElements.get('wiki-search'))

		const entrada = page.locator('.w-search__input')
		await entrada.fill('docker')
		await expect(page.locator('.w-search__pagina').first()).toBeVisible({ timeout: 10_000 })

		await entrada.press('ArrowDown')
		await expect(page.locator('[role="option"].esta-activa')).toHaveCount(1)

		await entrada.press('Escape')
		await expect(page.locator('.w-search__panel')).toBeHidden()
	})

	test('la barra ocupa la zona central en escritorio y toda la cabecera en móvil', async ({
		page,
	}) => {
		await page.goto('/')

		const anchos = await page.evaluate(() => {
			const barra = document.querySelector('.w-search__bar')!.getBoundingClientRect()
			return { barra: barra.width, viewport: document.documentElement.clientWidth }
		})

		// En escritorio la caja de la barra ronda la mitad del ancho; en móvil se
		// come todo lo que le dejan el logotipo y el botón de menú.
		const proporcion = anchos.barra / anchos.viewport
		expect(proporcion).toBeGreaterThan(0.4)
		expect(proporcion).toBeLessThan(0.95)
	})
})

test.describe('Cambio de tema', () => {
	test('las superficies cambian de color al instante', async ({ page }) => {
		await page.goto('/')
		await page.waitForFunction(() => !!customElements.get('wiki-theme-select'))

		// Las tarjetas animan `background` para el hover. Al cambiar de tema esa
		// transición hacía que se quedaran del color viejo un instante, así que
		// el conmutador apaga las transiciones mientras cambia.
		const superficies = ['.w-search__bar', '.w-theme__trigger', '.w-card']

		const medir = () =>
			page.evaluate(
				(sels) =>
					sels.map((s) => {
						const el = document.querySelector(s)
						return el ? getComputedStyle(el).backgroundColor : null
					}),
				superficies
			)

		// En móvil el conmutador de la cabecera no existe: vive al final del menú
		// desplegable, y con el menú abierto la portada no está a la vista.
		const conmutador = page.locator('header .w-theme')
		if (!(await conmutador.isVisible())) test.skip()

		const abrir = async () => await conmutador.locator('.w-theme__trigger').click()

		await abrir()
		await conmutador.locator('.w-theme__option[data-tema="light"]').click()
		await page.waitForTimeout(400)
		const claro = await medir()

		await abrir()
		await conmutador.locator('.w-theme__option[data-tema="dark"]').click()

		// Sin esperar: el color final tiene que estar ya puesto.
		const alVuelo = await medir()
		await page.waitForTimeout(400)
		const asentado = await medir()

		expect(alVuelo).toEqual(asentado)
		expect(asentado).not.toEqual(claro)
	})
})

test.describe('Bloques de código', () => {
	// Una página con los tres tipos de marco que gasta Expressive Code:
	// terminal (```bash), con título (```yaml title=…) y pelado (``` a secas).
	const CON_TODOS_LOS_MARCOS = '/docker/samba/'

	test('todos rotulan su lenguaje, y se ve', async ({ page }) => {
		await page.goto(CON_TODOS_LOS_MARCOS)

		const bloques = await page.evaluate(() =>
			[...document.querySelectorAll('.expressive-code')].map((ec) => {
				const marco = ec.querySelector('.frame')!
				const barra = marco.querySelector('.header')!
				const rotulo = getComputedStyle(barra, '::before')
				return {
					clases: marco.className.replace(' not-content', ''),
					lenguaje: barra.getAttribute('data-lenguaje'),
					contenido: rotulo.content,
					// El computado engaña: Expressive Code reutiliza este mismo
					// ::before para el semáforo de macOS de las terminales, con
					// `line-height: 0`, así que hay texto pero mide cero de alto
					// y no se ve nada. La interlínea es la que canta.
					interlinea: parseFloat(rotulo.lineHeight),
					opacidad: parseFloat(rotulo.opacity),
					display: rotulo.display,
				}
			})
		)

		expect(bloques.length).toBeGreaterThan(2)
		// La página tiene que seguir teniendo los tres tipos, o el test no prueba
		// lo que dice probar.
		const tipos = new Set(bloques.map((b) => b.clases))
		expect(tipos).toContain('frame is-terminal')
		expect(tipos).toContain('frame has-title')
		expect(tipos).toContain('frame')

		for (const bloque of bloques) {
			expect(bloque.lenguaje, `${bloque.clases} sin rotular`).toBeTruthy()
			expect(bloque.contenido).toContain(bloque.lenguaje!)
			expect(bloque.display, `${bloque.clases}: rótulo oculto`).not.toBe('none')
			expect(bloque.interlinea, `${bloque.clases}: rótulo de alto cero`).toBeGreaterThan(8)
			expect(bloque.opacidad, `${bloque.clases}: rótulo translúcido`).toBeGreaterThan(0.9)
		}
	})

	test('el botón de copiar vive en la barra y copia de verdad', async ({
		page,
		context,
		browserName,
	}) => {
		// El portapapeles solo se puede leer con permiso, y eso es cosa de
		// Chromium; en el resto basta con comprobar la colocación.
		const puedeLeerElPortapapeles = browserName === 'chromium'
		if (puedeLeerElPortapapeles) {
			await context.grantPermissions(['clipboard-read', 'clipboard-write'])
		}

		await page.goto(CON_TODOS_LOS_MARCOS)

		const bloques = page.locator('.expressive-code')
		const cuantos = await bloques.count()
		expect(cuantos).toBeGreaterThan(0)

		for (let i = 0; i < cuantos; i += 1) {
			const bloque = bloques.nth(i)
			const boton = bloque.locator('.copy button')
			await expect(boton).toHaveCount(1)

			const sitio = await bloque.evaluate((ec) => {
				const marco = ec.querySelector('.frame')!
				const rBarra = marco.querySelector('.header')!.getBoundingClientRect()
				const rBoton = ec.querySelector('.copy button')!.getBoundingClientRect()
				const rMarco = marco.getBoundingClientRect()
				return {
					enLaBarra: rBoton.top >= rBarra.top - 1 && rBoton.bottom <= rBarra.bottom + 1,
					dentroDelMarco: rBoton.right <= rMarco.right + 1,
				}
			})
			expect(sitio.enLaBarra, `bloque ${i}: el botón se sale de la barra`).toBe(true)
			expect(sitio.dentroDelMarco, `bloque ${i}: el botón se sale del marco`).toBe(true)
		}

		if (!puedeLeerElPortapapeles) return

		// La barra va en `z-index: 1`: si el botón no sube por encima, le roba
		// los clics y no copia nada. Este clic es el que lo destapa.
		const primero = bloques.first()
		await primero.scrollIntoViewIfNeeded()
		await primero.hover()
		await primero.locator('.copy button').click({ timeout: 5_000 })

		const copiado = await page.evaluate(() => navigator.clipboard.readText())
		const enPantalla = await primero.locator('pre').innerText()
		// El portapapeles trae CRLF en Windows, e `innerText` se come alguna
		// línea en blanco: se comparan las líneas con contenido.
		const lineas = (t: string) =>
			t
				.replace(/\r/g, '')
				.split('\n')
				.map((l) => l.trimEnd())
				.filter((l) => l !== '')

		expect(lineas(copiado).length).toBeGreaterThan(0)
		expect(lineas(copiado)).toEqual(lineas(enPantalla))
	})
})

test.describe('Cabecera', () => {
	test('ningún filete cruza la cabecera por el medio', async ({ page }) => {
		await page.goto('/')

		// Starlight usa la clase `header` dos veces: en el <header> fijo y en el
		// <div> interior. Un selector de clase pintaba el filete también en el
		// div, que va con relleno lateral, y salía una línea horizontal larga a
		// media cabecera, cruzando el logotipo y el buscador.
		//
		// Los botones y los <kbd> también llevan borde, claro: lo que no puede
		// haber es una línea ancha que no sea el borde inferior del <header>.
		const lineas = await page.evaluate(() => {
			const cabecera = document.querySelector('header.header')!
			const caja = cabecera.getBoundingClientRect()

			return [...cabecera.querySelectorAll('*')]
				.filter((el) => {
					const estilo = getComputedStyle(el)
					if (estilo.borderBottomWidth === '0px' || estilo.borderBottomStyle === 'none') {
						return false
					}
					const r = el.getBoundingClientRect()
					// Ancha de verdad y sin llegar al borde inferior de la cabecera.
					return r.width > caja.width * 0.8 && Math.abs(r.bottom - caja.bottom) > 1
				})
				.map((el) => `${el.tagName.toLowerCase()}.${el.className.toString().trim()}`)
		})

		expect(lineas, 'filetes anchos a media cabecera').toEqual([])
	})
})

test.describe('Conmutador de tema', () => {
	test('el menú abre, aplica el tema y lo recuerda', async ({ page }) => {
		await page.goto('/')
		await page.waitForFunction(() => !!customElements.get('wiki-theme-select'))

		// En móvil el conmutador vive al final del menú desplegable.
		const enCabecera = page.locator('header .w-theme')
		const conmutador = (await enCabecera.isVisible())
			? enCabecera
			: page.locator('.mobile-preferences .w-theme')

		if (!(await conmutador.isVisible())) {
			await page.locator('starlight-menu-button button').click()
		}

		const disparador = conmutador.locator('.w-theme__trigger')
		const menu = conmutador.locator('.w-theme__menu')

		await expect(menu).toBeHidden()
		await disparador.click()
		await expect(menu).toBeVisible()

		await conmutador.locator('.w-theme__option[data-tema="light"]').click()
		await expect(menu).toBeHidden()
		await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')

		await disparador.click()
		await conmutador.locator('.w-theme__option[data-tema="dark"]').click()
		await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

		// El contrato con Starlight: misma clave de localStorage.
		expect(await page.evaluate(() => localStorage.getItem('starlight-theme'))).toBe('dark')

		// Y sobrevive a la recarga.
		await page.reload()
		await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
	})

	test('se cierra con Escape', async ({ page }) => {
		await page.goto('/')
		await page.waitForFunction(() => !!customElements.get('wiki-theme-select'))

		const enCabecera = page.locator('header .w-theme')
		if (!(await enCabecera.isVisible())) test.skip()

		await enCabecera.locator('.w-theme__trigger').click()
		await expect(enCabecera.locator('.w-theme__menu')).toBeVisible()
		await page.keyboard.press('Escape')
		await expect(enCabecera.locator('.w-theme__menu')).toBeHidden()
	})
})

test.describe('Tablas', () => {
	// Una tabla que se escapa del .w-table no hace scroll horizontal en el
	// documento —el layout la recorta—, así que los tests de desborde no la
	// pillaban: se salía por debajo de la barra lateral derecha y ya está. Las
	// que fallaban vivían dentro de un <Steps>, que llega al plugin de rehype
	// como nodo MDX y no como elemento HTML.
	for (const { ruta, titulo } of PAGINAS) {
		test(`${ruta} envuelve todas sus tablas`, async ({ page }) => {
			await page.goto(ruta)
			await page.waitForLoadState('networkidle')

			const sueltas = await page.evaluate(() => {
				const contenido = document.querySelector('.sl-markdown-content')
				if (!contenido) return []
				return [...contenido.querySelectorAll('table')]
					.filter((t) => !t.closest('.w-table'))
					.map((t) => t.querySelector('th')?.textContent?.trim() ?? '(sin cabecera)')
			})

			expect(sueltas, `${titulo}: tablas fuera de .w-table → ${sueltas.join(', ')}`).toEqual([])
		})
	}

	test('ninguna caja se sale del ancho del contenido', async ({ page }) => {
		// Mide contra el ancestro desplazable más cercano: una tabla dentro de
		// un .w-table puede ser más ancha, eso es el diseño. Lo que no vale es
		// desbordar sin que nada haga scroll.
		for (const { ruta } of PAGINAS) {
			await page.goto(ruta)
			await page.waitForLoadState('networkidle')

			const fugados = await page.evaluate(() => {
				const contenido = document.querySelector('.sl-markdown-content')
				if (!contenido) return []
				const limite = contenido.getBoundingClientRect()
				const salidos: string[] = []

				for (const el of contenido.querySelectorAll('*')) {
					const caja = el.getBoundingClientRect()
					if (caja.width === 0) continue

					let padre = el.parentElement
					let desplazable = false
					while (padre && contenido.contains(padre)) {
						const overflow = getComputedStyle(padre).overflowX
						if (overflow === 'auto' || overflow === 'scroll' || overflow === 'hidden') {
							desplazable = true
							break
						}
						padre = padre.parentElement
					}
					if (desplazable) continue

					const exceso = Math.round(caja.right - limite.right)
					if (exceso > 1) salidos.push(`${el.tagName.toLowerCase()} +${exceso}px`)
				}
				return salidos.slice(0, 3)
			})

			expect(fugados, `${ruta}: se salen del contenido → ${fugados.join(', ')}`).toEqual([])
		}
	})

	test('el marco de la tabla acompaña al contenido, no al contenedor', async ({ page }) => {
		await page.goto('/perifericos/teclados-comparativa/')

		const cajas = page.locator('.w-table')
		expect(await cajas.count()).toBeGreaterThan(0)

		// El scroll vive en el .w-table; la tabla vuelve a ser display:table y
		// llena al menos todo el ancho de su caja, así que el borde nunca queda
		// colgando a la derecha de las filas.
		for (const caja of await cajas.all()) {
			const medidas = await caja.evaluate((el) => {
				const tabla = el.querySelector('table')!
				return {
					display: getComputedStyle(tabla).display,
					overflow: getComputedStyle(el).overflowX,
					anchoCaja: el.clientWidth,
					anchoTabla: tabla.getBoundingClientRect().width,
					bordeTabla: getComputedStyle(tabla).borderTopWidth,
				}
			})
			expect(medidas.display).toBe('table')
			expect(medidas.overflow).toBe('auto')
			expect(medidas.bordeTabla).toBe('0px')
			expect(medidas.anchoTabla).toBeGreaterThanOrEqual(medidas.anchoCaja - 1)
		}
	})
})

test.describe('Imágenes', () => {
	/**
	 * El fallo que persigue esto: un logo con fondo transparente trae la tinta
	 * de un solo color, y sobre uno de los dos temas se vuelve invisible. Pasó
	 * con el de Linux —negro sobre el tema oscuro— y con el de Pterodactyl
	 * —casi blanco sobre el claro—. La solución es la placa que pone
	 * src/rehype/placa-imagenes.mjs; esta prueba es la red para las imágenes
	 * que se añadan mañana.
	 *
	 * Se mide de verdad: se lee la imagen en un canvas, se calcula el contraste
	 * de cada píxel opaco contra el fondo que le queda debajo y se exige que la
	 * mayoría del dibujo se distinga. Una imagen opaca —una captura— trae su
	 * propio fondo y pasa sola.
	 */
	const CON_IMAGENES = [
		'/docker/pterodactyl/',
		'/docker/nginx-proxy-manager/',
		'/plex/servidor/',
		'/plex/cliente/',
		'/plex/tautulli/',
		'/windows/sonido/',
		'/windows/nvidia/',
		'/perifericos/teclados/',
	]

	/** Contraste mínimo aceptable entre la tinta y el fondo que tiene debajo. */
	const CONTRASTE_MINIMO = 1.5

	/** Fracción del dibujo que debe alcanzar ese contraste. */
	const FRACCION_VISIBLE = 0.6

	async function medir(page: Page) {
		return page.evaluate(
			async ({ minimo }) => {
				const luminancia = (r: number, g: number, b: number) => {
					const canal = (v: number) => {
						const c = v / 255
						return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
					}
					return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b)
				}

				const contraste = (a: number, b: number) =>
					(Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)

				/** Color de fondo efectivo: el primer ancestro que pinte algo. */
				const fondoDetras = (el: Element) => {
					for (let n: Element | null = el; n; n = n.parentElement) {
						const color = getComputedStyle(n).backgroundColor
						const [r, g, b, a = '1'] = color.match(/[\d.]+/g) ?? []
						if (Number(a) > 0) return luminancia(Number(r), Number(g), Number(b))
					}
					return luminancia(255, 255, 255)
				}

				const imgs = [...document.querySelectorAll<HTMLImageElement>('.sl-markdown-content img')]
				const informes: { src: string; transparencia: number; visible: number }[] = []

				for (const img of imgs) {
					await img.decode().catch(() => {})
					if (!img.naturalWidth) continue

					// Se lee a escala reducida: basta para saber de qué color es el
					// dibujo y evita mover megapíxeles por cada imagen.
					const ancho = Math.min(120, img.naturalWidth)
					const alto = Math.max(1, Math.round((ancho / img.naturalWidth) * img.naturalHeight))
					const lienzo = document.createElement('canvas')
					lienzo.width = ancho
					lienzo.height = alto
					const ctx = lienzo.getContext('2d')!
					ctx.drawImage(img, 0, 0, ancho, alto)
					const datos = ctx.getImageData(0, 0, ancho, alto).data

					// La placa, si la hay, es el fondo real de la tinta; si no, lo es
					// la superficie de la página.
					const fondo = fondoDetras(img)

					let opacos = 0
					let visibles = 0
					let transparentes = 0

					for (let i = 0; i < datos.length; i += 4) {
						const alfa = datos[i + 3]
						if (alfa < 32) {
							transparentes += 1
							continue
						}
						if (alfa <= 200) continue
						opacos += 1
						const l = luminancia(datos[i], datos[i + 1], datos[i + 2])
						if (contraste(l, fondo) >= minimo) visibles += 1
					}

					const total = datos.length / 4
					informes.push({
						src: new URL(img.currentSrc || img.src).pathname,
						transparencia: transparentes / total,
						visible: opacos ? visibles / opacos : 1,
					})
				}

				return informes
			},
			{ minimo: CONTRASTE_MINIMO }
		)
	}

	for (const ruta of CON_IMAGENES) {
		test(`${ruta} muestra sus imágenes en los dos temas`, async ({ page }) => {
			await page.goto(ruta)
			await page.waitForLoadState('networkidle')

			for (const tema of ['light', 'dark'] as const) {
				await page.evaluate((t) => {
					document.documentElement.dataset.theme = t
				}, tema)

				const informes = await medir(page)
				expect(informes.length, `${ruta} no tiene imágenes que medir`).toBeGreaterThan(0)

				for (const { src, transparencia, visible } of informes) {
					// Una captura de pantalla trae su propio fondo: el tema de la
					// wiki no la toca, así que no hay nada que comprobar.
					if (transparencia < 0.05) continue

					expect(
						visible,
						`${src} en tema ${tema}: solo el ${Math.round(visible * 100)}% del dibujo ` +
							`llega a ${CONTRASTE_MINIMO}:1 contra el fondo que tiene debajo. ` +
							'Márcala en el Markdown con #fondo-claro o #fondo-oscuro.'
					).toBeGreaterThanOrEqual(FRACCION_VISIBLE)
				}
			}
		})
	}
})

test.describe('Visor de imágenes', () => {
	// Las capturas se leen mal a ancho de columna: pulsarlas las abre a tamaño
	// completo. Lo monta src/components/Lupa.astro en el cliente, envolviendo
	// cada imagen en un <button> para que también funcione con el teclado.
	const CON_CAPTURAS = '/docker/pterodactyl/'

	test('al pulsar una imagen se abre ampliada', async ({ page }) => {
		await page.goto(CON_CAPTURAS)
		await page.waitForLoadState('networkidle')

		const visor = page.locator('.w-lupa')
		await expect(visor).toBeHidden()

		const primera = page.locator('.sl-markdown-content .w-ampliable').first()
		await expect(primera).toBeVisible()

		// El alt de la imagen del contenido tiene que llegar al visor: es lo que
		// se lee como pie y lo que anuncia el lector de pantalla.
		const alt = await primera.locator('img').getAttribute('alt')
		await primera.click()

		await expect(visor).toBeVisible()
		const grande = visor.locator('.w-lupa__img')
		await expect(grande).toBeVisible()
		expect(await grande.getAttribute('alt')).toBe(alt)

		// Y se ve de verdad: más grande que la miniatura y dentro de la pantalla.
		const medidas = await grande.evaluate((el) => ({
			ancho: el.getBoundingClientRect().width,
			alto: el.getBoundingClientRect().height,
			viewport: window.innerWidth,
			vpAlto: window.innerHeight,
		}))
		expect(medidas.ancho).toBeGreaterThan(0)
		expect(medidas.ancho).toBeLessThanOrEqual(medidas.viewport + 1)
		expect(medidas.alto).toBeLessThanOrEqual(medidas.vpAlto + 1)
	})

	test('se cierra con Escape, con la equis y pulsando fuera', async ({ page }) => {
		await page.goto(CON_CAPTURAS)
		await page.waitForLoadState('networkidle')

		const visor = page.locator('.w-lupa')
		const primera = page.locator('.sl-markdown-content .w-ampliable').first()

		await primera.click()
		await expect(visor).toBeVisible()
		await page.keyboard.press('Escape')
		await expect(visor).toBeHidden()

		await primera.click()
		await expect(visor).toBeVisible()
		await visor.locator('.w-lupa__cerrar').click()
		await expect(visor).toBeHidden()

		// Pulsar en el fondo de la escena cierra; sobre la imagen, no. La barra
		// de arriba tampoco cierra: lleva la equis y el pie, y perder el visor al
		// intentar leer el pie sería desconcertante.
		await primera.click()
		await expect(visor).toBeVisible()
		await visor.locator('.w-lupa__img').click()
		await expect(visor).toBeVisible()
		await visor.locator('.w-lupa__barra').click({ position: { x: 4, y: 4 } })
		await expect(visor).toBeVisible()

		// El punto se calcula: si la imagen llena la escena, un sitio fijo cae
		// encima de ella y el clic no llega al fondo.
		const escena = (await visor.locator('.w-lupa__escena').boundingBox())!
		const imagen = (await visor.locator('.w-lupa__img').boundingBox())!
		await page.mouse.click(
			escena.x + escena.width / 2,
			Math.max(escena.y + 2, imagen.y - 6)
		)
		await expect(visor).toBeHidden()
	})

	test('solo anima opacidad y escala, que es lo que va fluido', async ({ page }) => {
		// El visor desenfocaba la página de fondo con `backdrop-filter` y hacía
		// crecer la imagen desde su miniatura: iba a tirones, porque desenfocar
		// obliga a rasterizar la página entera en cada fotograma. La regla que
		// queda es que solo se animen propiedades que resuelve el compositor.
		await page.goto(CON_CAPTURAS)
		await page.waitForLoadState('networkidle')
		await page.locator('.sl-markdown-content .w-ampliable').first().click()

		const propiedades = await page.locator('.w-lupa__img').evaluate((el) =>
			el
				.getAnimations()
				.flatMap((anim) => anim.effect!.getKeyframes())
				.flatMap((fotograma) => Object.keys(fotograma))
				.filter((clave) => !['offset', 'computedOffset', 'easing', 'composite'].includes(clave))
		)

		expect(propiedades.length).toBeGreaterThan(0)
		for (const propiedad of propiedades) {
			expect(['opacity', 'transform']).toContain(propiedad)
		}

		// Y el fondo no lleva desenfoque, que era la causa del tirón.
		const desenfoque = await page.evaluate(() => {
			const hoja = [...document.styleSheets]
				.flatMap((s) => {
					try {
						return [...s.cssRules]
					} catch {
						return []
					}
				})
				.map((r) => r.cssText)
				.join('\n')
			return /\.w-lupa[^{]*::backdrop[^}]*backdrop-filter\s*:\s*blur\([^)]*[1-9]/.test(hoja)
		})
		expect(desenfoque, 'el fondo del visor vuelve a llevar blur animado').toBe(false)
	})

	test('se pasa de una imagen a otra sin cerrar', async ({ page }) => {
		await page.goto(CON_CAPTURAS)
		await page.waitForLoadState('networkidle')

		const total = await page.locator('.sl-markdown-content .w-ampliable').count()
		expect(total).toBeGreaterThan(1)

		await page.locator('.sl-markdown-content .w-ampliable').first().click()
		const visor = page.locator('.w-lupa')
		await expect(visor).toBeVisible()
		await expect(visor.locator('.w-lupa__contador')).toHaveText(`1 / ${total}`)

		const primera = await visor.locator('.w-lupa__img').getAttribute('src')

		await visor.locator('.w-lupa__paso--adelante').click()
		await expect(visor.locator('.w-lupa__contador')).toHaveText(`2 / ${total}`)
		expect(await visor.locator('.w-lupa__img').getAttribute('src')).not.toBe(primera)
		await expect(visor).toBeVisible()

		// Las flechas del teclado hacen lo mismo.
		await page.keyboard.press('ArrowRight')
		await expect(visor.locator('.w-lupa__contador')).toHaveText(`3 / ${total}`)
		await page.keyboard.press('ArrowLeft')
		await expect(visor.locator('.w-lupa__contador')).toHaveText(`2 / ${total}`)

		// Y da la vuelta: desde la primera hacia atrás se llega a la última.
		await visor.locator('.w-lupa__paso--atras').click()
		await visor.locator('.w-lupa__paso--atras').click()
		await expect(visor.locator('.w-lupa__contador')).toHaveText(`${total} / ${total}`)
	})

	test('sin animación si el sistema la ha desactivado', async ({ page }) => {
		// Con `prefers-reduced-motion` el visor abre y cierra en seco: nada de
		// zoom, y Escape vuelve a cerrar de una vez sin esperar a ninguna
		// animación.
		await page.emulateMedia({ reducedMotion: 'reduce' })
		await page.goto(CON_CAPTURAS)
		await page.waitForLoadState('networkidle')

		const visor = page.locator('.w-lupa')
		await page.locator('.sl-markdown-content .w-ampliable').first().click()
		await expect(visor).toBeVisible()

		expect(
			await page.locator('.w-lupa__img').evaluate((el) => el.getAnimations().length)
		).toBe(0)

		await page.keyboard.press('Escape')
		await expect(visor).toBeHidden()
	})

	test('la placa de color viaja con el logo', async ({ page }) => {
		// El logo de Pterodactyl es de tinta casi blanca y lleva `#fondo-oscuro`.
		// Si el visor lo pinta sobre su propio fondo, desaparece.
		await page.goto(CON_CAPTURAS)
		await page.waitForLoadState('networkidle')

		const logo = page.locator('.sl-markdown-content img.w-img-placa--oscuro').first()
		await expect(logo).toBeVisible()
		await logo.click()

		const grande = page.locator('.w-lupa__img')
		await expect(grande).toHaveClass(/w-img-placa--oscuro/)

		// Y esa clase pinta de verdad: el fondo no es transparente.
		const fondo = await grande.evaluate((el) => getComputedStyle(el).backgroundColor)
		expect(fondo).not.toBe('rgba(0, 0, 0, 0)')
	})

	test('las imágenes que ya son enlace se dejan en paz', async ({ page }) => {
		await page.goto(CON_CAPTURAS)
		await page.waitForLoadState('networkidle')

		const enlazadas = await page.evaluate(
			() =>
				document.querySelectorAll('.sl-markdown-content a .w-ampliable').length
		)
		expect(enlazadas).toBe(0)
	})
})

test.describe('Barra lateral', () => {
	/**
	 * La wiki es HTML estático: cada clic en la barra lateral recarga la página
	 * entera y el navegador no restaura el scroll de un panel con `overflow`.
	 * Al abrir una nota de las de abajo la barra volvía al principio y había
	 * que bajar otra vez. Lo repone el script de src/components/Sidebar.astro.
	 */
	test('mantiene su posición al navegar', async ({ page, isMobile }) => {
		// En móvil la barra vive en el panel desplegable, que se cierra al
		// navegar: no hay posición que conservar entre páginas.
		test.skip(isMobile, 'la barra lateral no está a la vista en móvil')

		await page.goto('/linux/configuracion/')

		const panel = page.locator('.sidebar-pane')
		const medidas = () =>
			panel.evaluate((el) => ({ scrollTop: el.scrollTop, scrollHeight: el.scrollHeight, clientHeight: el.clientHeight }))

		const { scrollHeight, clientHeight } = await medidas()
		expect(scrollHeight, 'la barra debería tener más alto que su panel').toBeGreaterThan(clientHeight)

		// Se baja hasta el final de la barra, donde viven las últimas secciones.
		await panel.evaluate((el) => el.scrollTo({ top: el.scrollHeight }))
		const bajada = (await medidas()).scrollTop
		expect(bajada).toBeGreaterThan(0)

		// El scroll se guarda en el siguiente frame de animación.
		await page.waitForFunction(
			(esperado) => sessionStorage.getItem('w-sidebar-scroll') === String(esperado),
			bajada
		)

		await panel.locator('a', { hasText: 'eMule' }).click()
		await expect(page.locator('h1#_top')).toHaveText('eMule')

		// Lo que se pedía: la barra no vuelve arriba, y el enlace de la página
		// en la que estamos se ve sin tener que buscarlo.
		expect((await medidas()).scrollTop, 'la barra ha vuelto al principio').toBeGreaterThan(0)

		const visible = await panel.evaluate((el) => {
			const activo = el.querySelector('[aria-current="page"]')
			if (!activo) return false
			const caja = el.getBoundingClientRect()
			const suyo = activo.getBoundingClientRect()
			return suyo.top >= caja.top && suyo.bottom <= caja.bottom
		})
		expect(visible, 'el enlace de la página actual queda fuera de la vista').toBe(true)
	})
})
