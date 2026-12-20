/**
 * Estructura de la wiki: única fuente de verdad para la navegación.
 *
 * `sections` lleva metadatos propios (`icon`, `kicker`, `summary`) que el
 * esquema de Starlight no admite, así que se derivan dos cosas de aquí:
 *   · `sidebar`     → lo que consume astro.config.mjs (solo campos válidos).
 *   · `sectionMeta` → mapa por etiqueta que leen Sidebar.astro y las rejillas
 *                     de tarjetas para recuperar icono, kicker y resumen.
 */
export const sections = [
	{
		label: 'Linux',
		icon: 'terminal',
		kicker: 'Servidor',
		summary:
			'Red, arranque, comandos que siempre se olvidan, discos, monitorización y el SAI.',
		items: [
			{ label: 'Configuración del sistema', link: '/linux/configuracion/' },
			{ label: 'Comandos esenciales', link: '/linux/comandos/' },
			{ label: 'Discos y almacenamiento', link: '/linux/discos/' },
			{ label: 'Monitorización', link: '/linux/monitorizacion/' },
			{ label: 'SAI y NUT', link: '/linux/sai/' },
		],
	},
	{
		label: 'Docker',
		icon: 'container',
		kicker: 'Contenedores',
		summary:
			'Instalación, uso diario y los servicios que corren en contenedor: Caddy, NPM, Samba y Pterodactyl.',
		items: [
			{ label: 'Instalar Docker', link: '/docker/instalacion/' },
			{ label: 'Uso diario', link: '/docker/uso/' },
			{ label: 'Caddy', link: '/docker/caddy/' },
			{ label: 'Cloudflare Tunnel', link: '/docker/cloudflare-tunnel/' },
			{ label: 'Nginx Proxy Manager', link: '/docker/nginx-proxy-manager/' },
			{ label: 'Samba', link: '/docker/samba/' },
			{ label: 'Pterodactyl', link: '/docker/pterodactyl/' },
		],
	},
	{
		label: 'Plex',
		icon: 'play',
		kicker: 'Media',
		summary:
			'Servidor y cliente, scripts de mantenimiento, conversión con FFmpeg, FileBot y Tautulli.',
		items: [
			{ label: 'Servidor', link: '/plex/servidor/' },
			{ label: 'Cliente', link: '/plex/cliente/' },
			{ label: 'FileBot: expresiones', link: '/plex/filebot/' },
			{ label: 'Scripts de administración', link: '/plex/scripts-admin/' },
			{ label: 'Scripts de archivos', link: '/plex/scripts-archivos/' },
			{ label: 'Conversión con FFmpeg', link: '/plex/conversion-ffmpeg/' },
			{ label: 'Tautulli', link: '/plex/tautulli/' },
		],
	},
	{
		label: 'Windows',
		icon: 'window',
		kicker: 'Escritorio',
		summary: 'Ajustes del equipo de escritorio: sonido y DAC y panel de NVIDIA.',
		items: [
			{ label: 'Sonido y DAC', link: '/windows/sonido/' },
			{ label: 'NVIDIA', link: '/windows/nvidia/' },
		],
	},
	{
		label: 'Periféricos',
		icon: 'keyboard',
		kicker: 'Hardware',
		summary: 'Teclados magnéticos: qué significa cada especificación y qué modelos merecen la pena.',
		items: [
			{ label: 'Teclados magnéticos', link: '/perifericos/teclados/' },
			{ label: 'Comparativa de modelos', link: '/perifericos/teclados-comparativa/' },
		],
	},
	{
		label: 'Descargas',
		icon: 'download',
		kicker: 'P2P',
		summary: 'Configuración de eMule y mantenimiento de listas M3U.',
		items: [
			{ label: 'eMule', link: '/descargas/emule/' },
		],
	},
	{
		label: 'Desarrollo',
		icon: 'code',
		kicker: 'Programación',
		summary: 'Publicar librerías Java en Maven Central con Gradle y firma GPG.',
		items: [
			{ label: 'Publicar en Maven Central', link: '/desarrollo/maven-central/' },
		],
	},
]

/** Lo que entiende Starlight: solo `label`, `items`, `link`. */
export const sidebar = sections.map(({ label, items }) => ({
	label,
	items: items.map(({ label: itemLabel, link }) => ({ label: itemLabel, link })),
}))

/** Metadatos propios, indexados por la etiqueta del grupo. */
export const sectionMeta = Object.fromEntries(
	sections.map((section) => [
		section.label,
		{ icon: section.icon, kicker: section.kicker, summary: section.summary, items: section.items },
	])
)
