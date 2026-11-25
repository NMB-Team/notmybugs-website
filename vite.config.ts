import { readFile } from 'node:fs/promises'
import { defineConfig, type Connect } from 'vite'
import react from '@vitejs/plugin-react'
import homeCopy from './src/content/en/home.json' with { type: 'json' }
import hubCopy from './src/content/en/developer/hub.json' with { type: 'json' }
import englishWiki from './src/content/en/developer/ui.json' with { type: 'json' }
import russianWiki from './src/content/ru/developer/ui.json' with { type: 'json' }
import { renderCopy } from './src/content/renderCopy.ts'

const hubEntry = 'developer/index.html'
const wikiEntry = 'developer/limen/index.html'
const russianWikiEntry = 'developer/limen/ru/index.html'
const englishWikiEntry = 'developer/limen/en/index.html'
const englishApiEntry = 'developer/limen/api/index.html'
const russianApiEntry = 'developer/limen/api/ru/index.html'
const htmlPages = ['index.html', hubEntry, wikiEntry, englishWikiEntry, russianWikiEntry, englishApiEntry, russianApiEntry]

const redirectDeveloperDirectory: Connect.NextHandleFunction = (request, response, next) => {
	const match = request.url?.match(/^(\/developer(?:\/limen(?:\/(?:en|ru)|\/api(?:\/ru)?)?)?)(\?.*)?$/)

	if (!match || (request.method !== 'GET' && request.method !== 'HEAD')) {
		return next()
	}

	const [, pathname, query = ''] = match
	response.writeHead(302, { Location: pathname + '/' + query }).end()
}

export default defineConfig({
	base: './',
	plugins: [
		react(),
		{
			name: 'portal-render-blocking',
			transformIndexHtml: {
				order: 'post',
				handler(html, context) {
					const filename = context.filename.replace(/\\/g, '/')

					if (filename.endsWith('/' + hubEntry) || filename.endsWith('/index.html') && !filename.includes('/developer/')) {
						return html.replace(/<script type="module"(?! blocking=)/g, '<script type="module" blocking="render"')
					}
				},
			},
		},
		{
			name: 'site-pages',
			configureServer(server) {
				server.middlewares.use(redirectDeveloperDirectory)
			},
			configurePreviewServer(server) {
				server.middlewares.use(redirectDeveloperDirectory)
			},
			transformIndexHtml: {
				order: 'pre',
				async handler(html, context) {
					const filename = context.filename.replace(/\\/g, '/')

					if (filename.endsWith('/' + hubEntry)) {
						return renderCopy(html, hubCopy.meta)
					}

					const isRussianApi = filename.endsWith('/' + russianApiEntry)

					if (isRussianApi || filename.endsWith('/' + englishApiEntry)) {
						const template = await readFile(new URL('./src/content/developer/api/shell.html', import.meta.url), 'utf8')
						const wiki = isRussianApi ? russianWiki : englishWiki
						const hubHref = isRussianApi ? '../../../' : '../../'

						return renderCopy(template, {
							...wiki.shell,
							email: homeCopy.email,
							github: homeCopy.github,
							copyright: homeCopy.copyright,
							...wiki.api,
							hubHref,
						})
					}

					const isEnglishWiki = filename.endsWith('/' + englishWikiEntry)

					if (isEnglishWiki || filename.endsWith('/' + russianWikiEntry)) {
						const template = await readFile(new URL('./src/content/developer/shell.html', import.meta.url), 'utf8')
						const wiki = isEnglishWiki ? englishWiki : russianWiki

						return renderCopy(template, {
							...wiki.shell,
							email: homeCopy.email,
							github: homeCopy.github,
							copyright: homeCopy.copyright,
							hubHref: '../../',
						})
					}

					if (filename.endsWith('/index.html') && !filename.endsWith('/' + wikiEntry)) {
						return renderCopy(html, homeCopy.meta)
					}
				},
			},
		},
	],
	build: {
		rolldownOptions: {
			input: htmlPages,
		},
	},
	server: {
		headers: { 'Cache-Control': 'no-store' },
		host: '127.0.0.1',
		port: 5173,
		strictPort: true,
	},
	preview: {
		headers: { 'Cache-Control': 'no-store' },
		host: '127.0.0.1',
		port: 4173,
		strictPort: true,
	}
})
