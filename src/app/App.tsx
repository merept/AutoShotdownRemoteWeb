import { App as AntApp, ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { useEffect, useState } from 'react'
import HomePage from '../pages/HomePage'
import DeviceControl from '../features/device-control/DeviceControl'
import { useTaskMessages } from '../features/device-control/useTaskMessages'
import TopBar from './TopBar'
import { currentPage } from './navigation'
import { useDevices } from './useDevices'
import './app.css'

export default function App() {
  return (
    <ConfigProvider locale={zhCN} theme={{ token: {
      colorPrimary: '#1677ff',
      borderRadius: 10,
      fontFamily: '"Segoe UI", "Microsoft YaHei", sans-serif',
    } }}>
      <AntApp message={{ top: 'calc(var(--web-header-height) + 12px)', maxCount: 3 }}>
        <RemoteApp />
      </AntApp>
    </ConfigProvider>
  )
}

function RemoteApp() {
  const { message } = AntApp.useApp()
  const [requested, setRequested] = useState(currentPage)
  const { devices, device, setSelected, ready, connected } = useDevices()
  const page = device ? requested : 'home'
  useTaskMessages(devices, page === 'home' ? undefined : device?.id)

  useEffect(() => {
    const syncPage = () => setRequested(currentPage())
    window.addEventListener('hashchange', syncPage)
    return () => window.removeEventListener('hashchange', syncPage)
  }, [])

  useEffect(() => {
    if (ready && !device && requested !== 'home') {
      window.history.replaceState(null, '', '#/')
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

  return (
    <>
      <TopBar page={page} enabled={!!device} />
      <main className="web-main">
        {page === 'home' || !device ? (
          <HomePage devices={devices} ready={ready} connected={connected} />
        ) : (
          <DeviceControl key={`${device.id}:${page}`} devices={devices} device={device} connected={connected} mode={page}
            onDeviceSelect={setSelected} />
        )}
      </main>
    </>
  )
}
