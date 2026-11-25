import { useEffect, useState } from 'react'
import copy from '../../content/en/home.json'
import { preventProtectedAssetAction } from '../../shared/protectAsset'
import './SiteFooter.scss'

const STATUS_MESSAGES = copy.status
const TYPE_SPEED_MS = 70
const DELETE_SPEED_MS = 45
const CYCLE_MS = 5000
const START_DELAY_MS = 200

type SiteFooterProps = {
	isStarted: boolean
	statusStarted: boolean
}

function TypewriterStatus({ isStarted }: Pick<SiteFooterProps, 'isStarted'>) {
	const [messageIndex, setMessageIndex] = useState(0)
	const [visibleLength, setVisibleLength] = useState(0)
	const [isDeleting, setIsDeleting] = useState(false)
	const [isTypingActive, setIsTypingActive] = useState(false)
	const message = STATUS_MESSAGES[messageIndex]

	useEffect(() => {
		if (!isStarted) {
			return undefined
		}

		const timeout = setTimeout(() => setIsTypingActive(true), START_DELAY_MS)
		return () => clearTimeout(timeout)
	}, [isStarted])

	useEffect(() => {
		if (!isTypingActive) {
			return undefined
		}

		const holdTime = Math.max(
			CYCLE_MS - message.length * (TYPE_SPEED_MS + DELETE_SPEED_MS),
			1200,
		)

		if (!isDeleting && visibleLength < message.length) {
			const timeout = setTimeout(
				() => setVisibleLength(visibleLength + 1),
				TYPE_SPEED_MS,
			)

			return () => clearTimeout(timeout)
		}

		if (!isDeleting && visibleLength === message.length) {
			const timeout = setTimeout(() => setIsDeleting(true), holdTime)
			return () => clearTimeout(timeout)
		}

		if (isDeleting && visibleLength > 0) {
			const timeout = setTimeout(
				() => setVisibleLength(visibleLength - 1),
				DELETE_SPEED_MS,
			)

			return () => clearTimeout(timeout)
		}

		const timeout = setTimeout(() => {
			setMessageIndex(current => (current + 1) % STATUS_MESSAGES.length)
			setIsDeleting(false)
		}, TYPE_SPEED_MS)

		return () => clearTimeout(timeout)
	}, [isDeleting, isTypingActive, message, visibleLength])

	return (
		<p className='status-text' aria-live='polite' data-started={isTypingActive}>
			<span>{message.slice(0, visibleLength)}</span>
			<span className='status-cursor' aria-hidden='true' />
		</p>
	)
}

export default function SiteFooter({ isStarted, statusStarted }: SiteFooterProps) {
	return (
		<>
			<div className={`home-branding${isStarted ? ' home-branding--started' : ''}`}>
				<img
					className='footer-logo'
					width={1846}
					height={954}
					src={`${import.meta.env.BASE_URL}NMB-logo.png`}
					alt={copy.teamName}
					draggable={false}
					onContextMenu={preventProtectedAssetAction}
					onCopy={preventProtectedAssetAction}
					onDragStart={preventProtectedAssetAction}
				/>
				<TypewriterStatus isStarted={statusStarted} />
			</div>
			<footer className='site-footer'>
				<div className='footer-meta'>
					<a href={`mailto:${copy.email}`}>{copy.email}</a>
					<a href='https://github.com/NMB-Team' target='_blank' rel='noreferrer'>
						{copy.github}
					</a>
					<span>{copy.copyright}</span>
				</div>
			</footer>
		</>
	)
}
