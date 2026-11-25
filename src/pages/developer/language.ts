import './language.scss'

const preferenceKey = 'nmb-wiki-language'

export function getWikiLanguage(): 'en' | 'ru' {
	try {
		const saved = window.localStorage.getItem(preferenceKey)

		if (saved === 'en' || saved === 'ru') {
			return saved
		}
	} catch {
		// storage may be disabled by the browser
	}

	const preferences = navigator.languages.length ? navigator.languages : [navigator.language]

	for (const locale of preferences) {
		const [language] = locale.toLowerCase().split('-')

		if (language === 'en' || language === 'ru') {
			return language
		}
	}

	return 'en'
}

export function rememberWikiLanguage(language: string) {
	try {
		window.localStorage.setItem(preferenceKey, language)
	} catch {
		// the language link still works when storage is disabled
	}
}

export function animateLanguageChange(...elements: Element[]) {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
		return
	}

	const textElements = new Set<HTMLElement>()

	for (const element of elements) {
		const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)

		while (walker.nextNode()) {
			const text = walker.currentNode
			const parent = text.parentElement

			if (parent instanceof HTMLElement && text.textContent?.trim() && !parent.closest('pre')) {
				textElements.add(parent)
			}
		}
	}

	for (const element of textElements) {
		element.classList.remove('language-text-reveal')
	}

	document.documentElement.getBoundingClientRect()

	for (const element of textElements) {
		element.classList.add('language-text-reveal')
	}
}
