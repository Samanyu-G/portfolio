import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import '@fontsource/instrument-serif/latin-400'
import '@fontsource/instrument-serif/latin-400-italic'
import '@fontsource/inter-tight/latin-400'
import '@fontsource/inter-tight/latin-500'
import '@fontsource/inter-tight/latin-600'
import '@fontsource/jetbrains-mono/latin-400'
import '@fontsource/silkscreen/latin-400'
import './styles.css'

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>)
