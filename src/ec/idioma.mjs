/**
 * Plugin de Expressive Code: escribe el lenguaje del bloque donde el CSS pueda
 * leerlo.
 *
 * El lenguaje solo vive en el `<pre data-language="…">`, y el rótulo se pinta
 * en el `<figcaption class="header">`, que es su hermano *anterior*. Desde CSS
 * no se puede leer un atributo de un hermano, y `attr()` solo lee los del
 * elemento al que pertenece el pseudoelemento, así que el dato se copia a los
 * dos sitios: al `<figure class="frame">` y a la propia cabecera.
 */

/** Nombres legibles. Lo que no esté aquí sale tal cual lo llama Shiki. */
const NOMBRES = {
	bash: 'Terminal',
	sh: 'Terminal',
	shell: 'Terminal',
	zsh: 'Terminal',
	powershell: 'PowerShell',
	ps1: 'PowerShell',
	yaml: 'YAML',
	yml: 'YAML',
	json: 'JSON',
	ini: 'INI',
	toml: 'TOML',
	html: 'HTML',
	css: 'CSS',
	js: 'JavaScript',
	javascript: 'JavaScript',
	ts: 'TypeScript',
	typescript: 'TypeScript',
	py: 'Python',
	python: 'Python',
	java: 'Java',
	sql: 'SQL',
	diff: 'Diff',
	txt: 'Texto',
	text: 'Texto',
	plaintext: 'Texto',
}

export function idiomaEnElMarco() {
	return {
		name: 'idioma-en-el-marco',
		hooks: {
			postprocessRenderedBlock: ({ codeBlock, renderData }) => {
				// Un cerco sin lenguaje (``` a secas) llega aquí sin `language`,
				// pero Expressive Code lo pinta igual: se rotula como texto en
				// lugar de dejar la barra vacía.
				const lenguaje = codeBlock.language || 'plaintext'
				const marco = renderData.blockAst
				if (!marco?.properties) return

				const nombre = NOMBRES[lenguaje] ?? lenguaje
				marco.properties['data-lenguaje'] = nombre

				const cabecera = (marco.children ?? []).find(
					(hijo) => hijo.type === 'element' && hijo.tagName === 'figcaption'
				)
				if (cabecera?.properties) cabecera.properties['data-lenguaje'] = nombre
			},
		},
	}
}
