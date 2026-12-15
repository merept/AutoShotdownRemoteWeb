import { Card, Empty, Skeleton } from 'antd'
import DeviceStatus from '../features/device-control/DeviceStatus'
import type { Device } from '../features/device-control/types'
import PairingForm from '../features/pairing/PairingForm'

type Props = {
  devices: Device[]
  ready: boolean
  connected: boolean
}

export default function HomePage({ devices, ready, connected }: Props) {
  return (
    <div className="home-grid">
      <Card title="设备配对">
        {ready ? <PairingForm deviceCount={devices.length} /> : <Skeleton active paragraph={{ rows: 1 }} />}
      </Card>
      <Card title="设备状态">
        {devices.length ? (
          <ul className="home-status-list" aria-label="设备列表">
            {devices.map(device => (
              <li key={device.id}><DeviceStatus device={device} connected={connected} identify /></li>
            ))}
          </ul>
        ) : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无已配对设备" />}
      </Card>
    </div>
  )
}
