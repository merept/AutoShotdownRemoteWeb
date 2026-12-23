import { App, Button, Input, Popover, Space } from 'antd'
import { useState } from 'react'
import { api } from '../../shared/api'
import type { Device } from './types'

export default function DeviceAlias({ device }: { device: Device }) {
  const { message } = App.useApp()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [saving, setSaving] = useState(false)

  async function save() {
    if (saving) return
    setSaving(true)
    try {
      await api('/devices/' + encodeURIComponent(device.id) + '/alias', { alias: draft.trim() })
      setOpen(false)
    } catch (error) {
      void message.error(error instanceof Error ? error.message : String(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Popover title="修改设备别名" trigger="click" open={open} onOpenChange={next => {
      if (next) setDraft(device.name)
      setOpen(next)
    }} placement="topLeft" classNames={{ root: 'device-alias-popover' }} content={
      <form onSubmit={event => {
        event.preventDefault()
        void save()
      }}>
        <Input aria-label="设备别名" placeholder="留空恢复设备名" maxLength={40} value={draft}
          disabled={saving} onChange={event => setDraft(event.target.value)} />
        <Space style={{ marginTop: 8 }}>
          <Button size="small" onClick={() => setOpen(false)}>取消</Button>
          <Button size="small" type="primary" htmlType="submit" loading={saving}>保存</Button>
        </Space>
      </form>
    }>
      <button className="device-name-button" type="button" aria-label={`修改设备别名：${device.name}`}>{device.name}</button>
    </Popover>
  )
}
