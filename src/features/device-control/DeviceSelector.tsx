import { Select, Typography } from 'antd'
import type { Device } from './types'

export default function DeviceSelector({ devices, device, onSelect }: {
  devices: Device[]
  device?: Device
  onSelect: (id: string) => void
}) {
  return (
    <div className="device-selector">
      <Typography.Text strong>目标电脑</Typography.Text>
      <Select aria-label="目标电脑" placeholder="暂无已配对设备" value={device?.id} onChange={onSelect}
        disabled={!devices.length}
        options={devices.map(item => ({
          value: item.id,
          label: `${item.name} · ${item.online ? '在线' : '离线'} · ${item.id.slice(0, 8)}`,
        }))} />
    </div>
  )
}
