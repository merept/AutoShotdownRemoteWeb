import { CloseOutlined } from '@ant-design/icons'
import { App, Button, Card, DatePicker, InputNumber, Modal, Tooltip, Typography } from 'antd'
import dayjs from 'dayjs'
import { useEffect, useState } from 'react'
import { controlPages, type ControlMode } from '../../app/navigation'
import { api } from '../../shared/api'
import DeviceSelector from './DeviceSelector'
import DeviceStatus from './DeviceStatus'
import PowerActions from './PowerActions'
import { defaultPower, powerChoice, supportsPower } from './powerAction'
import ScheduleChoices from './ScheduleChoices'
import { deviceDate, durationFields, durationParts } from './scheduleLabels'
import type { Command, Device, Entry, PowerOptions } from './types'

const dateFormat = 'YYYY-MM-DDTHH:mm:ss'

export default function DeviceControl({ devices, device, connected, mode, onDeviceSelect }: {
  devices: Device[]
  device: Device
  connected: boolean
  mode: ControlMode
  onDeviceSelect: (id: string) => void
}) {
  const [duration, setDuration] = useState(() => durationParts(1800))
  const [localTime, setLocalTime] = useState('')
  const [busy, setBusy] = useState(false)
  const { message } = App.useApp()
  const [options, setOptions] = useState<PowerOptions>(defaultPower)
  const [confirm, setConfirm] = useState<Command | null>(null)
  const [synced, setSynced] = useState(false)
  const snapshot = device.snapshot
  const task = snapshot?.task.task
  const zone = snapshot?.timezone
  const capabilities = snapshot?.powerCapabilities
  const selectedAction = powerChoice(options.action, options.force)
  const taskAction = powerChoice(task?.action, task?.force)
  const supported = supportsPower(options.action, capabilities)
  const unavailable = !connected || !device.online || !snapshot || !synced
  const seconds = duration.hours * 3600 + duration.minutes * 60 + duration.seconds
  const invalid = mode === 'countdown' && (!Number.isInteger(seconds) || seconds < 1 || seconds > 604800)
    || mode === 'datetime' && !localTime

  useEffect(() => {
    let active = true
    setSynced(false)
    if (device.online && connected) {
      void api('/devices/' + device.id)
        .then(() => { if (active) setSynced(true) })
        .catch(error => { if (active) void message.error({ key: 'device-sync', content: error.message }) })
    }
    return () => { active = false }
  }, [connected, device.id, device.online, message])

  useEffect(() => {
    if (connected && !device.online) {
      void message.warning({ key: 'device-sync', content: '设备离线。' })
    } else if (synced) {
      message.destroy('device-sync')
    }
  }, [connected, device.online, message, synced])

  async function submit() {
    if (!confirm || unavailable) return
    setBusy(true)
    try {
      const result = await api<{ ok: boolean; message?: string }>('/devices/' + device.id + '/commands', confirm)
      void message.open(result.ok ? { type: 'success', content: '客户端已接受。' }
        : { type: 'error', content: result.message ?? '客户端拒绝了命令。' })
    } catch (error) {
      void message.error(error instanceof Error ? error.message : String(error))
    } finally {
      setBusy(false)
      setConfirm(null)
    }
  }

  function schedule() {
    if (invalid || !supported) return
    if (mode === 'countdown') {
      setConfirm({ kind: mode, seconds, ...options })
    } else if (mode === 'datetime') {
      setConfirm({ kind: mode, localTime, ...options })
    } else {
      setConfirm({ kind: mode, ...options })
    }
  }

  function selectTime(entry: Entry) {
    const value = typeof entry === 'number' ? entry : entry.seconds
    if (typeof entry !== 'number') {
      if (!supportsPower(entry.action, capabilities)) {
        void message.warning(`目标电脑不支持${powerChoice(entry.action, entry.force).label}。`)
        return
      }
      setOptions({ action: entry.action, force: entry.force, skipWhenBusy: entry.skipWhenBusy })
    }
    if (mode === 'datetime' && zone) {
      setLocalTime(deviceDate(zone, value))
    } else if (mode === 'countdown') {
      setDuration(durationParts(value))
    }
  }

  return (
    <section className="control-grid">
      <Card title={controlPages[mode].label} className="control-card">
        <div className="control-form">
          <DeviceSelector devices={devices} device={device} onSelect={onDeviceSelect} />
          {mode === 'countdown' && (
            <section className="control-fields" aria-label="设置倒计时时长">
              <Typography.Text strong>设置倒计时时长</Typography.Text>
              <div className="duration-grid">
                {durationFields.map(({ key, label }) => (
                  <div className="duration-tile" key={key}>
                    <Tooltip title={`清空${label}`}>
                      <button className="clear-duration" type="button" aria-label={`清空${label}`}
                        onClick={() => setDuration(previous => ({ ...previous, [key]: 0 }))}>
                        <CloseOutlined />
                      </button>
                    </Tooltip>
                    <InputNumber aria-label={label} variant="borderless" min={0} max={key === 'hours' ? 168 : 59}
                      precision={0} value={duration[key]}
                      onChange={value => setDuration(previous => ({ ...previous, [key]: value ?? 0 }))} />
                    <span>{label}</span>
                  </div>
                ))}
              </div>
              <ScheduleChoices dated={false} snapshot={snapshot} onSelect={selectTime} />
            </section>
          )}
          {mode === 'datetime' && (
            <section className="control-fields" aria-label="设置关机日期和时间">
              <Typography.Text strong>设置关机日期和时间</Typography.Text>
              <div className="date-tile">
                <DatePicker className="schedule-date-picker" variant="borderless" size="large"
                  classNames={{ popup: { root: 'schedule-date-popup' } }}
                  aria-label="关机日期和时间" placeholder="选择关机日期和时间"
                  showTime={{ format: 'HH:mm:ss' }} format="YYYY-MM-DD HH:mm:ss"
                  value={localTime ? dayjs(localTime) : null}
                  onChange={value => setLocalTime(value?.format(dateFormat) ?? '')} />
              </div>
              <Typography.Text type="secondary">目标电脑时区 {zone ?? '等待同步'}</Typography.Text>
              <ScheduleChoices dated snapshot={snapshot} onSelect={selectTime} />
            </section>
          )}
          {mode === 'immediate' && (
            <Typography.Text type="secondary">确认后，所选电脑将立即{selectedAction.label}。</Typography.Text>
          )}
          <PowerActions options={options} capabilities={capabilities} immediate={mode === 'immediate'}
            disabled={unavailable || !!task} busy={busy} invalid={invalid} onChange={setOptions} onStart={schedule} />
        </div>
      </Card>
      <Card title="设备状态" className="control-status-card">
        <DeviceStatus device={device} connected={connected} />
        {task && (
          <Button className="cancel-task" block danger disabled={unavailable || busy || snapshot?.task.status === 'executing'}
            onClick={() => setConfirm({ kind: 'cancel', taskId: task.id })}>取消{taskAction.label}任务</Button>
        )}
      </Card>
      <Modal open={!!confirm} title={confirm?.kind === 'cancel' ? '取消当前任务？' : `向此电脑发送${selectedAction.label}命令？`}
        okText="确认" cancelText="返回" confirmLoading={busy} okButtonProps={{ disabled: unavailable }}
        onOk={() => void submit()} onCancel={() => { if (!busy) setConfirm(null) }}>
        <p>{device.name}</p>
        {confirm && confirm.kind !== 'cancel' && confirm.skipWhenBusy && <p>全屏时跳过{selectedAction.label}</p>}
      </Modal>
    </section>
  )
}
