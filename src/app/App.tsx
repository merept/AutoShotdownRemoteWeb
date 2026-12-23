import { App as AntApp, ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { useEffect, useRef, useState } from 'react'
import HomePage from '../pages/HomePage'
import DeviceControl from '../features/device-control/DeviceControl'
import { useTaskMessages } from '../features/device-control/useTaskMessages'
import TopBar from './TopBar'
import { controlPages, currentPage, modes, type Page } from './navigation'
import { useDevices } from './useDevices'
import './app.css'

export default function App({ initialPin }: { initialPin?: string }) {
  return (
    <ConfigProvider locale={zhCN} theme={{ token: {
      colorPrimary: '#1677ff',
      borderRadius: 10,
      fontFamily: '"Segoe UI", "Microsoft YaHei", sans-serif',
    } }}>
      <AntApp message={{ top: 'calc(var(--web-header-height) + 12px)', maxCount: 3 }}>
        <RemoteApp initialPin={initialPin} />
      </AntApp>
    </ConfigProvider>
  )
}

function RemoteApp({ initialPin }: { initialPin?: string }) {
  const { message } = AntApp.useApp()
  const [requested, setRequested] = useState(currentPage)
  const pendingPin = useRef(initialPin)
  const { devices, device, setSelected, ready, connected, reconnect } = useDevices()
  const page = device ? requested : 'home'
  useTaskMessages(devices, page === 'home' ? undefined : device?.id)

  useEffect(() => {
    const syncPage = () => setRequested(currentPage())
    if (window.location.pathname === '/' && window.location.hash.startsWith('#/')) {
      const path = window.location.hash.slice(1)
      if (path === '/' || modes.some(mode => controlPages[mode].path === path)) {
        window.history.replaceState(null, '', path + window.location.search)
        syncPage()
      }
    }
    window.addEventListener('popstate', syncPage)
    return () => window.removeEventListener('popstate', syncPage)
  }, [])

  useEffect(() => {
    if (ready && !device && requested !== 'home') {
      window.history.replaceState(null, '', '/')
      setRequested('home')
    }
  }, [device, ready, requested])

  useEffect(() => {
    if (!ready) return
    if (connected) {
      message.destroy('connection')
      return
    }
    const timer = setTimeout(() => {
      void message.warning({ key: 'connection', content: '正在重新连接远控服务。' })
    }, 4000)
    return () => clearTimeout(timer)
  }, [connected, message, ready])

  function navigate(next: Page) {
    const path = next === 'home' ? '/' : controlPages[next].path
    if (window.location.pathname !== path) {
      window.history.pushState(null, '', path)
      setRequested(next)
    }
  }

  function consumeLinkPin() {
    const pin = pendingPin.current
    pendingPin.current = undefined
    return pin
  }

  return (
    <>
      <TopBar page={page} enabled={!!device} onNavigate={navigate} />
      <main className="web-main">
        {page === 'home' || !device ? (
          <HomePage devices={devices} ready={ready} connected={connected} reconnect={reconnect} consumeLinkPin={consumeLinkPin} />
        ) : (
          <DeviceControl key={`${device.id}:${page}`} devices={devices} device={device} connected={connected} mode={page}
            onDeviceSelect={setSelected} />
        )}
      </main>
    </>
  )
}
