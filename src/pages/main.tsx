import { renderPage } from '../app/renderPage'
import { setupPortalTransition } from '../app/portalTransition'
import HomePage from './home/HomePage'

const fromPortal = setupPortalTransition('./developer/')

renderPage(<HomePage fromPortal={fromPortal} />)
