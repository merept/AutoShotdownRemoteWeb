import { App, Button, Form, Input } from 'antd'
import { useEffect, useState } from 'react'
import { api } from '../../shared/api'

export default function PairingForm() {
  const { message } = App.useApp()
  const [busy, setBusy] = useState(false)
  const [waitingFor, setWaitingFor] = useState<string | null>(null)

  useEffect(() => {
    if (waitingFor === null) return
    let active = true
    let timer: ReturnType<typeof setTimeout>
    async function check() {
      try {
        const { status } = await api<{ status: string }>('/pairings/' + waitingFor)
        if (!active) return
        if (status === 'pending') {
          timer = setTimeout(() => void check(), 1000)
          return
        }
        const labels: Record<string, string> = {
          accepted: '设备已绑定到当前账号。', rejected: '桌面端拒绝了绑定。',
          offline: '设备已离线。', conflict: '设备已绑定到其他账号。', expired: '确认超时，请重新生成 PIN。',
        }
        void message.open({ key: 'pairing', type: status === 'accepted' ? 'success' : 'warning',
          content: labels[status] ?? '绑定尚未完成。' })
        setWaitingFor(null)
      } catch (error) {
        if (active) {
          void message.error({ key: 'pairing', content: error instanceof Error ? error.message : String(error) })
          setWaitingFor(null)
        }
      }
    }
    timer = setTimeout(() => void check(), 1000)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [message, waitingFor])

  async function pair({ pin }: { pin: string }) {
    setBusy(true)
    try {
      const result = await api<{ id: string }>('/pairings', { pin: pin.trim() })
      setWaitingFor(result.id)
      void message.info({ key: 'pairing', content: '请在桌面端确认绑定到当前账号。' })
    } catch (error) {
      void message.error({ key: 'pairing', content: error instanceof Error ? error.message : String(error) })
    } finally {
      setBusy(false)
    }
  }

  return (
    <section aria-label="配对设备">
      <Form className="pairing-form" layout="inline" onFinish={pair}
        onFinishFailed={() => void message.error({ key: 'pairing', content: '请输入 8 位 PIN。' })}>
        <Form.Item name="pin" help={false} rules={[{ required: true, pattern: /^\d{8}$/ }]}>
          <Input aria-label="配对 PIN" placeholder="桌面端配对 PIN" inputMode="numeric" maxLength={8} />
        </Form.Item>
        <Button htmlType="submit" type="primary" loading={busy} disabled={waitingFor !== null}>配对设备</Button>
      </Form>
    </section>
  )
}
