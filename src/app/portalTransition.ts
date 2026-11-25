import './styles/portal-transition.scss'

function pagePath(url: URL) {
	return url.pathname.replace(/(?:\/index\.html|\/)$/, '')
}

export function setupPortalTransition(destinationPath: string) {
	const root = document.documentElement
	const destination = new URL(destinationPath, location.href)
	const motion = matchMedia('(prefers-reduced-motion: no-preference)')
	const referrer = document.referrer ? new URL(document.referrer) : null
	const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
	const arriving = motion.matches && navigation?.type !== 'reload'
		&& referrer?.origin === destination.origin && pagePath(referrer) === pagePath(destination)

	if (arriving) {
		root.dataset.portalTransition = 'enter'
	}

	window.addEventListener('pageshow', event => {
		if (event.persisted && root.dataset.portalTransition === 'exit') {
			root.dataset.portalTransition = 'enter'
		}
	})

	document.addEventListener('click', async event => {
		if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
			|| !motion.matches || typeof root.getAnimations !== 'function') {
			return
		}

		const link = (event.target as Element).closest('a')
		if (!link?.href || link.hasAttribute('download') || (link.target && link.target !== '_self')) {
			return
		}

		const target = new URL(link.href)
		if (target.origin !== destination.origin || pagePath(target) !== pagePath(destination)) {
			return
		}

		event.preventDefault()
		if (root.dataset.portalTransition === 'exit') {
			return
		}

		root.dataset.portalTransition = 'exit'
		const animations = root.getAnimations({ subtree: true }).filter(animation =>
			'animationName' in animation
			&& (animation.animationName === 'portal-disassemble' || animation.animationName === 'portal-backdrop-out'))

		await Promise.allSettled(animations.map(animation => animation.finished))
		location.assign(target)
	})

	return arriving
}
