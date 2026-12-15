import { Alert, Empty, Select, Space, Typography } from 'antd'
import { useEffect, useState } from 'react'
import DeviceControl from '../features/device-control/DeviceControl'
import type { Device } from '../features/device-control/types'
import PairingForm from '../features/pairing/PairingForm'
import { api } from '../shared/api'

export default function HomePage() {
  const [devices, setDevices] = useState<Device[]>([])
  const [selected, setSelected] = useState<string>()
  const [ready, setReady] = useState(false)
  const [connected, setConnected] = useState(false)
  const device = devices.find(item => item.id === selected) ?? devices[0]

  useEffect(() => {
    let active = true
    let events: EventSource | undefined
    let retry: ReturnType<typeof setTimeout> | undefined
    async function connect() {
      try {
        const initial = await api<Device[]>('/devices')
        if (!active) return
        setDevices(initial)
        setReady(true)
        events = new EventSource('/api/events')
        events.addEventListener('devices', event => {
          if (active) setDevices(JSON.parse(event.data) as Device[])
        })
        events.onopen = () => { if (active) setConnected(true) }
        events.onerror = () => { if (active) setConnected(false) }
      } catch {
        if (active) retry = setTimeout(() => void connect(), 2500)
      }
    }
    void connect()
    return () => {
      active = false
      events?.close()
      clearTimeout(retry)
    }
  }, [])

  return (
    <main style={{ maxWidth: 760, margin: '32px auto', padding: '0 16px' }}>
      <Space orientation="vertical" size="large" style={{ width: '100%' }}>
        <Typography.Title>AutoShutdown 远程控制</Typography.Title>
        {!connected && <Alert type="warning" title="正在连接远控服务" />}
        {ready && <PairingForm deviceCount={devices.length} />}
        {devices.length > 0 ? (
          <Select aria-label="控制设备" value={device?.id} onChange={setSelected}
            options={devices.map(item => ({ value: item.id, label: `${item.name} · ${item.online ? '在线' : '离线'} · ${item.id.slice(0, 8)}` }))} />
        ) : <Empty description="暂无已配对设备" />}
        {device && <DeviceControl key={device.id} device={device} connected={connected} />}
      </Space>
    </main>
  )
}
