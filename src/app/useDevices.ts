import { useEffect, useState } from 'react'
import type { Device } from '../features/device-control/types'
import { api } from '../shared/api'

export function useDevices() {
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
        events.onopen = () => {
          if (active) setConnected(true)
        }
        events.onerror = () => {
          if (active) setConnected(false)
        }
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

  return { devices, device, setSelected, ready, connected }
}
