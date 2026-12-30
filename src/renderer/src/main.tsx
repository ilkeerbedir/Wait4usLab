import '@fontsource-variable/inter/wght.css'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/400-italic.css'
import '@fontsource/jetbrains-mono/500.css'
import '@fontsource/jetbrains-mono/500-italic.css'
import '@fontsource/jetbrains-mono/700.css'
import '@fontsource/cascadia-mono/400.css'
import '@fontsource/cascadia-mono/700.css'
import '@xterm/xterm/css/xterm.css'
import './styles/app.css'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { start } from './store'
import { applyTheme } from './theme'

applyTheme()
// the editor and the terminal measure letters once, so the fonts have to be there first
const fonts = ['500 16px "JetBrains Mono"', '700 16px "JetBrains Mono"', '15px "Cascadia Mono"'].map(f => document.fonts.load(f, 'aığş')).concat(document.fonts.load('15px "Prompt Sign"', '❯'))
void Promise.all([start(), Promise.allSettled(fonts)]).then(() => createRoot(document.getElementById('root')!).render(<App />))
