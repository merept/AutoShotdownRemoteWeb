import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import App from './app/App'

dayjs.locale('zh-cn')

const url = new URL(window.location.href)
const pins = url.searchParams.getAll('pin')
if (pins.length) {
  url.searchParams.delete('pin')
  window.history.replaceState(window.history.state, '', url)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App initialPin={pins.length === 1 ? pins[0] : pins.length ? '' : undefined} />
  </StrictMode>,
)
