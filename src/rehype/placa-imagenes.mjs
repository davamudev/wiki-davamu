/**
 * Plugin de rehype: pone una placa de color debajo de las imágenes con fondo
 * transparente.
 *
 * Por qué hace falta. Un logo en PNG con fondo transparente trae la tinta de un
 * solo color, pensada para el fondo del sitio de donde salió. El de Linux es
 * negro: sobre el tema oscuro desaparecía. El de Pterodactyl es casi blanco, y
 * el que se perdía era en el tema claro. La wiki tiene los dos temas, así que
 * ninguna de las dos imágenes puede depender del fondo de la página.
 *
 * La solución es no dejar que el fondo cambie: la imagen se apoya siempre en la
 * superficie para la que se dibujó, clara u oscura, en los dos temas.
 *
 * Se marca en el Markdown con un fragmento en la URL:
 *
 *     ![Linux](/img/linux/linux.png#fondo-claro)
 *     ![Pterodactyl](/img/pterodactyl/pterodactyl.png#fondo-oscuro)
 *
 * El fragmento admite varias palabras separadas por coma, para un icono que
 * además no debe ocupar toda la columna:
 *
 *     ![Teclado](/img/teclados/keyboard.webp#fondo-claro,pequena)
 *
 * El fragmento va en la URL y no en una clase o un atributo porque así el
 * Markdown sigue siendo Markdown: un `#` en un `src` de imagen el navegador lo
 * ignora, de modo que si este plugin se cae la imagen sigue cargando igual.
 *
 * Se camina el árbol a mano, como en envolver-tablas.mjs, para no depender de
 * `unist-util-visit`, que solo está en el árbol como dependencia transitiva.
 */

const PLACAS = {
	'fondo-claro': 'w-img-placa--claro',
	'fondo-oscuro': 'w-img-placa--oscuro',
}

/** Un icono cuadrado estirado a toda la columna no dice más: solo pesa más. */
const TAMANOS = {
	pequena: 'w-img--pequena',
}

export function placaImagenes() {
	return (arbol) => recorrer(arbol)
}

function recorrer(nodo) {
	if (!Array.isArray(nodo.children)) return

	for (const hijo of nodo.children) {
		if (hijo.type !== 'element') continue
		if (hijo.tagName === 'img') aplicarPlaca(hijo)
		recorrer(hijo)
	}
}

function aplicarPlaca(img) {
	const src = img.properties?.src
	if (typeof src !== 'string') return

	const corte = src.lastIndexOf('#')
	if (corte === -1) return

	const palabras = src.slice(corte + 1).split(',')
	const placa = palabras.map((p) => PLACAS[p]).find(Boolean)
	const tamano = palabras.map((p) => TAMANOS[p]).find(Boolean)
	if (!placa && !tamano) return

	// El fragmento se quita del `src`: ya ha dicho lo que tenía que decir, y
	// dejarlo solo ensucia el HTML.
	img.properties.src = src.slice(0, corte)

	const clases = img.properties.className ?? []
	img.properties.className = [
		...(Array.isArray(clases) ? clases : [clases]),
		...(placa ? ['w-img-placa', placa] : []),
		...(tamano ? [tamano] : []),
	]
}
