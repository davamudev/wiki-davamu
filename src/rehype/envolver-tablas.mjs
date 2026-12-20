/**
 * Plugin de rehype: envuelve cada `<table>` del contenido en un
 * `<div class="w-table">`.
 *
 * Por qué hace falta. Para que una tabla ancha se desplace dentro de su caja
 * lo obvio es darle `display: block; overflow-x: auto`, pero eso rompe la
 * tabla: las filas pasan a vivir en una caja de tabla anónima que se ajusta a
 * su contenido, mientras el borde y el radio siguen el ancho del bloque. En
 * las tablas estrechas se veía el marco llegando al final del contenedor y
 * las filas cortándose a media caja.
 *
 * Con un contenedor propio la tabla vuelve a ser `display: table` y el scroll
 * vive en el `<div>`, así que borde, radio y filas coinciden siempre.
 *
 * Se camina el árbol a mano en lugar de tirar de `unist-util-visit` para no
 * depender de un paquete que solo está en el árbol como dependencia
 * transitiva de Astro.
 */
export function envolverTablas() {
	return (arbol) => envolverHijos(arbol)
}

function envolverHijos(nodo) {
	if (!Array.isArray(nodo.children)) return

	for (let i = 0; i < nodo.children.length; i += 1) {
		const hijo = nodo.children[i]

		// Un nodo que no es un elemento HTML puede seguir teniendo hijos: un
		// componente MDX como `<Steps>` llega aquí como `mdxJsxFlowElement`, y
		// las tablas viven dentro. Saltarlo dejaba esas tablas sin envolver, y
		// por tanto desbordando su caja en lugar de desplazarse.
		if (hijo.type !== 'element') {
			envolverHijos(hijo)
			continue
		}

		// Una tabla ya envuelta se deja en paz: el plugin es idempotente.
		const yaEnvuelta =
			nodo.tagName === 'div' && !!nodo.properties?.className?.includes?.('w-table')

		if (hijo.tagName === 'table' && !yaEnvuelta) {
			// `tabindex` hace la caja desplazable también con el teclado; sin
			// `role="region"`, que exigiría un nombre accesible por tabla.
			nodo.children[i] = {
				type: 'element',
				tagName: 'div',
				properties: { className: ['w-table'], tabindex: 0 },
				children: [hijo],
			}
			continue
		}

		envolverHijos(hijo)
	}
}
