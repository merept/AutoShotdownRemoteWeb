import { App, Button, Form, Input } from 'antd'
import { useEffect, useEffectEvent, useState } from 'react'
import { api } from '../../shared/api'
import type { Device } from '../device-control/types'

const validPin = /^\d{8}$/

export default function PairingForm({ deviceCount, reconnect, consumeLinkPin }: {
  deviceCount: number
  reconnect: () => void
  consumeLinkPin: () => string | undefined
}) {
  const { message } = App.useApp()
  const [busy, setBusy] = useState(false)
  const [waitingFor, setWaitingFor] = useState<number | null>(null)

  useEffect(() => {
    if (waitingFor === null) return
    if (deviceCount > waitingFor) {
      setWaitingFor(null)
      void message.success({ key: 'pairing', content: '设备已配对。' })
      return
    }
    const timer = setTimeout(() => {
      setWaitingFor(null)
      void message.warning({ key: 'pairing', content: '配对尚未完成。请检查桌面端是否确认，或重新生成 PIN。' })
    }, 60_000)
    return () => clearTimeout(timer)
  }, [deviceCount, message, waitingFor])

  async function pair({ pin }: { pin: string }) {
    setBusy(true)
    try {
      const devices = await api<Device[]>('/devices')
      reconnect()
      await api('/pairings', { pin: pin.trim() })
      setWaitingFor(devices.length)
      void message.info({ key: 'pairing', content: '请在桌面端确认允许此浏览器控制。' })
    } catch (error) {
      void message.error({ key: 'pairing', content: error instanceof Error ? error.message : String(error) })
    } finally {
      setBusy(false)
    }
  }

  const pairFromLink = useEffectEvent(() => {
    const pin = consumeLinkPin()
    if (pin === undefined) return
    if (!validPin.test(pin)) {
      void message.error({ key: 'pairing', content: '配对链接无效，请输入桌面端当前的 8 位 PIN。' })
      return
    }
    void pair({ pin })
  })

  useEffect(() => {
    pairFromLink()
  }, [])

  return (
    <section aria-label="配对设备">
      <Form className="pairing-form" layout="inline" onFinish={pair}
        onFinishFailed={() => void message.error({ key: 'pairing', content: '请输入 8 位 PIN。' })}>
        <Form.Item name="pin" help={false} rules={[{ required: true, pattern: validPin }]}>
          <Input aria-label="配对 PIN" placeholder="桌面端配对 PIN" inputMode="numeric" maxLength={8} />
        </Form.Item>
        <Button htmlType="submit" type="primary" loading={busy} disabled={waitingFor !== null}>配对设备</Button>
      </Form>
    </section>
  )
}
