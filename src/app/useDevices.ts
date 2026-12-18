import { useEffect, useState } from 'react'
import type { Device } from '../features/device-control/types'
import { api } from '../shared/api'

export function useDevices(accountId?: string) {
  const [devices, setDevices] = useState<Device[]>([])
  const [selected, setSelected] = useState<string>()
  const [ready, setReady] = useState(false)
  const [connected, setConnected] = useState(false)
  const [loadedFor, setLoadedFor] = useState<string>()
  const visible = accountId && loadedFor === accountId ? devices : []
  const device = visible.find(item => item.id === selected) ?? visible[0]

  useEffect(() => {
    if (!accountId) {
      setLoadedFor(undefined)
      setDevices([])
      setReady(false)
      setConnected(false)
      return
    }
    let active = true
    let events: EventSource | undefined
    let retry: ReturnType<typeof setTimeout> | undefined

    async function connect() {
      try {
        const initial = await api<Device[]>('/devices')
        if (!active) return
        setDevices(initial)
        setLoadedFor(accountId)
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
        events.addEventListener('session-ended', () => {
          if (active) window.dispatchEvent(new Event('account-session-ended'))
        })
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
  }, [accountId])

  return { devices: visible, device, setSelected, ready: loadedFor === accountId && ready,
    connected: loadedFor === accountId && connected }
}
