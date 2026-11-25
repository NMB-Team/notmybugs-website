import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import copy from '../../content/en/home.json'
import SiteFooter from '../../widgets/site-footer/SiteFooter'
import './HomePage.scss'

const LogoScene = lazy(() => import('../../features/logo-scene/LogoScene'))

function AnimatedGradient() {
	return <div className='animated-gradient' aria-hidden='true' />
}

type StartupFadeProps = {
	onRevealStart: () => void
}

function StartupFade({ onRevealStart }: StartupFadeProps) {
	const [hidden, setHidden] = useState(false)

	useEffect(() => {
		let secondFrame = 0
		const firstFrame = requestAnimationFrame(() => {
			secondFrame = requestAnimationFrame(() => {
				setHidden(true)
				onRevealStart()
			})
		})

		return () => {
			cancelAnimationFrame(firstFrame)
			cancelAnimationFrame(secondFrame)
		}
	}, [onRevealStart])

	return (
		<div
			className={`startup-fade${hidden ? ' startup-fade--hidden' : ''}`}
			aria-hidden='true'
		/>
	)
}

export default function HomePage({ fromPortal }: { fromPortal: boolean }) {
	const [isStarted, setIsStarted] = useState(fromPortal)
	const [isLogoRevealed, setIsLogoRevealed] = useState(false)
	const handleStartupReveal = useCallback(() => setIsStarted(true), [])
	const handleLogoRevealed = useCallback(() => setIsLogoRevealed(true), [])

	return (
		<main className='site-shell'>
			<AnimatedGradient />
			<a className='developer-link' href={`${import.meta.env.BASE_URL}developer/`}>
				{copy.developerLink}<span aria-hidden='true'> →</span>
			</a>
			<div className='home-scene'>
				<Suspense fallback={null}>
					<LogoScene onRevealed={handleLogoRevealed} />
				</Suspense>
			</div>
			<SiteFooter isStarted={isStarted} statusStarted={isLogoRevealed} />
			{!fromPortal && <StartupFade onRevealStart={handleStartupReveal} />}
		</main>
	)
}
