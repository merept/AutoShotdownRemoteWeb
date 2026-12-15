import { Button, Form, Input } from 'antd'
import { useEffect, useRef, useState } from 'react'
import { api } from '../../shared/api'

export default function PairingForm({ deviceCount }: { deviceCount: number }) {
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [waitingFor, setWaitingFor] = useState<number | null>(null)
  const previousCount = useRef(deviceCount)

  useEffect(() => {
    if (waitingFor === null) return
    if (deviceCount > waitingFor) {
      setWaitingFor(null)
      setNotice('设备已配对。')
      return
    }
    const timer = setTimeout(() => {
      setWaitingFor(null)
      setNotice('配对尚未完成。请检查桌面端是否确认，或重新生成 PIN。')
    }, 60_000)
    return () => clearTimeout(timer)
  }, [deviceCount, waitingFor])

  async function pair({ pin }: { pin: string }) {
    setBusy(true)
    setNotice('')
    previousCount.current = deviceCount
    try {
      await api('/pairings', { pin: pin.trim() })
      setWaitingFor(previousCount.current)
      setNotice('请在桌面端确认允许此浏览器控制。')
    } catch (error) {
      setNotice(String(error instanceof Error ? error.message : error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section aria-label="配对设备">
      <Form layout="inline" onFinish={pair}>
        <Form.Item name="pin" rules={[{ required: true, pattern: /^\d{8}$/, message: '请输入 8 位 PIN' }]}>
          <Input aria-label="配对 PIN" placeholder="桌面端配对 PIN" inputMode="numeric" maxLength={8} />
        </Form.Item>
        <Button htmlType="submit" type="primary" loading={busy} disabled={waitingFor !== null}>配对设备</Button>
      </Form>
      {notice && <p role="status">{notice}</p>}
    </section>
  )
}
