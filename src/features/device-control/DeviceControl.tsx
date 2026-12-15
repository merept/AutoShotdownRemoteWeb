import { Alert, Button, Card, Input, InputNumber, Modal, Segmented, Space } from 'antd'
import { useEffect, useState } from 'react'
import { api } from '../../shared/api'
import type { Command, Device, Entry } from './types'

const modes = [
  { label: '立即关机', value: 'immediate' },
  { label: '倒计时', value: 'countdown' },
  { label: '指定时间', value: 'datetime' },
] as const

function entries(values: Entry[] | undefined, minimum: number) {
  return [...new Set(values?.flatMap(value => {
    if (typeof value === 'number') return value >= minimum ? [value] : []
    return value.seconds >= minimum && (!value.action || value.action === 'shutdown') ? [value.seconds] : []
  }))]
}

function deviceDate(zone: string, seconds: number) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date())
  const number = (type: string) => Number(parts.find(part => part.type === type)?.value)
  return new Date(Date.UTC(number('year'), number('month') - 1, number('day'), 0, 0, seconds))
    .toISOString().slice(0, 16)
}

export default function DeviceControl({ device, connected }: { device: Device; connected: boolean }) {
  const [mode, setMode] = useState<typeof modes[number]['value']>('immediate')
  const [seconds, setSeconds] = useState<number | null>(1800)
  const [localTime, setLocalTime] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [confirm, setConfirm] = useState<Command | null>(null)
  const [synced, setSynced] = useState(false)
  const snapshot = device.snapshot
  const task = snapshot?.task.task
  const zone = snapshot?.timezone
  const unavailable = !connected || !device.online || !snapshot || !synced

  useEffect(() => {
    let active = true
    setSynced(false)
    if (device.online && connected) {
      void api('/devices/' + device.id)
        .then(() => { if (active) setSynced(true) })
        .catch(error => { if (active) setNotice(error.message) })
    }
    return () => { active = false }
  }, [connected, device.id, device.online])

  async function submit() {
    if (!confirm || unavailable) return
    setBusy(true)
    try {
      const result = await api<{ ok: boolean; message?: string }>('/devices/' + device.id + '/commands', confirm)
      setNotice(result.ok ? '客户端已接受。' : result.message ?? '客户端拒绝了命令。')
    } catch (error) {
      setNotice(String(error instanceof Error ? error.message : error))
    } finally {
      setBusy(false)
      setConfirm(null)
    }
  }

  function schedule() {
    if (mode === 'countdown') {
      if (seconds && Number.isInteger(seconds) && seconds <= 604800) setConfirm({ kind: mode, seconds })
    } else if (mode === 'datetime') {
      if (localTime) setConfirm({ kind: mode, localTime })
    } else {
      setConfirm({ kind: mode })
    }
  }

  function choices(title: string, values: number[], dated: boolean) {
    if (!values.length) return null
    return (
      <div>
        <p>{title}</p>
        <Space wrap>
          {values.map(value => {
            const formatted = dated && zone ? deviceDate(zone, value) : null
            return <Button key={value} onClick={() => {
              if (formatted) {
                setLocalTime(formatted)
              } else {
                setSeconds(value)
              }
            }}>{formatted?.replace('T', ' ') ?? `${value} 秒`}</Button>
          })}
        </Space>
      </div>
    )
  }

  return (
    <Card title={device.name}>
      <Space orientation="vertical" style={{ width: '100%' }}>
        {unavailable && <Alert type="warning" title={device.online ? '等待设备状态同步' : '设备离线'} />}
        {notice && <p role="status">{notice}</p>}
        {snapshot?.task.message && <p>{snapshot.task.message}</p>}
        {task && <div>
          当前任务 · {new Date(task.targetAt).toLocaleString('zh-CN', { timeZone: zone })}
          <Button disabled={unavailable || busy || snapshot?.task.status === 'executing'} onClick={() => setConfirm({ kind: 'cancel', taskId: task.id })}>取消任务</Button>
        </div>}
        <Segmented options={modes.map(item => ({ ...item }))} value={mode} onChange={setMode} />
        {mode === 'countdown' && <>
          <InputNumber aria-label="倒计时秒数" min={1} max={604800} precision={0} value={seconds} onChange={setSeconds} suffix="秒" />
          {choices('预设', entries(snapshot?.countdownPresets, 1), false)}
          {choices('历史', entries(snapshot?.countdownHistory, 1), false)}
        </>}
        {mode === 'datetime' && <>
          <label>目标电脑时间（{zone ?? '等待同步'}）
            <Input type="datetime-local" value={localTime} onChange={event => setLocalTime(event.target.value)} />
          </label>
          {choices('预设', entries(snapshot?.datetimePresets, 0), true)}
          {choices('历史', entries(snapshot?.datetimeHistory, 0), true)}
        </>}
        <Button type="primary" danger={mode === 'immediate'} disabled={unavailable || !!task || busy
          || (mode === 'countdown' && !seconds) || (mode === 'datetime' && !localTime)} onClick={schedule}>下发{modes.find(item => item.value === mode)?.label}</Button>
      </Space>
      <Modal open={!!confirm} title={confirm?.kind === 'cancel' ? '取消当前任务？' : '向此电脑发送关机命令？'}
        okText="确认" cancelText="返回" confirmLoading={busy} okButtonProps={{ disabled: unavailable }}
        onOk={() => void submit()} onCancel={() => { if (!busy) setConfirm(null) }}>
        <p>{device.name}</p>
      </Modal>
    </Card>
  )
}
