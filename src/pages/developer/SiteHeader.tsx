import { type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { shell as english } from '../../content/en/developer/ui.json'
import { shell as russian } from '../../content/ru/developer/ui.json'
import { rememberWikiLanguage } from './language'
import { SiteSearch } from './SiteSearch'
import englishFlag from './assets/flags/en.svg'
import russianFlag from './assets/flags/ru.svg'
import './SiteHeader.scss'

type Language = 'en' | 'ru'
type Props = {
	language: Language
	hubHref: string
	docsHome?: boolean
	children?: ReactNode
	onLanguageChange: (language: Language) => void
}

const languages = [
	{ id: 'en', name: 'English', flag: englishFlag },
	{ id: 'ru', name: 'Русский', flag: russianFlag },
] as const

export function SiteHeader({ language, hubHref, docsHome, children, onLanguageChange }: Props) {
	const copy = language === 'ru' ? russian : english
	const hub = new URL(hubHref, location.href)
	const home = new URL('../', hub)

	return (
		<header className='site-header' lang={language}>
			<a className='site-brand' href={home.href}>
				<img src={new URL('nmb-bug.svg', home).href} width='30' height='30' alt='' />
			</a>
			<nav className='site-header-nav' aria-label={copy.navigation}>
				<a href={hub.href} aria-current={docsHome ? 'page' : undefined}>{copy.developersLink}</a>
			</nav>
			<div className='site-header-tools'>
				{children}
				<SiteSearch language={language} hubHref={hub.href} />
			</div>
			<div className='wiki-language' role='group' aria-label={copy.languageSwitcher}>
				{languages.map(({ id, name, flag }) => (
					<button key={id} type='button' lang={id} aria-label={name} title={name} aria-pressed={id === language}
						onClick={() => {
							rememberWikiLanguage(id)
							onLanguageChange(id)
						}}
					><img src={flag} width='24' height='16' alt='' /></button>
				))}
			</div>
		</header>
	)
}

export function mountSiteHeader(props: Props) {
	const root = createRoot(document.querySelector('#siteHeader')!)

	flushSync(() => root.render(<SiteHeader {...props} />))

	return root
}
