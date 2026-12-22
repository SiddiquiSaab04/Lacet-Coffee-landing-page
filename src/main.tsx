import '@fontsource/gloock'
import '@fontsource-variable/hanken-grotesk'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './styles/base.css'
import './styles/scenes.css'
import { isCalm } from './lib/capability'

document.documentElement.classList.toggle('calm', isCalm)
const root = document.getElementById('root')
if (root) createRoot(root).render(<App />)
