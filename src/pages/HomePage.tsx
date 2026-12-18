import { App, Button, Card, Empty, Popconfirm, Skeleton } from 'antd'
import DeviceStatus from '../features/device-control/DeviceStatus'
import type { Device } from '../features/device-control/types'
import PairingForm from '../features/pairing/PairingForm'
import { api } from '../shared/api'

type Props = {
  devices: Device[]
  ready: boolean
  connected: boolean
  signedIn: boolean
  onLogin: () => void
}

export default function HomePage({ devices, ready, connected, signedIn, onLogin }: Props) {
  const { message } = App.useApp()

  async function unbind(id: string) {
    try {
      await api('/devices/' + encodeURIComponent(id) + '/binding', undefined, 'DELETE')
      void message.success('设备已解绑。')
    } catch (error) {
      void message.error(error instanceof Error ? error.message : String(error))
    }
  }

  return (
    <div className="home-grid">
      <Card title="设备配对">
        {signedIn ? (ready ? <PairingForm /> : <Skeleton active paragraph={{ rows: 1 }} />)
          : <Button type="primary" onClick={onLogin}>登录后绑定设备</Button>}
      </Card>
      <Card title="设备状态">
        {devices.length ? (
          <ul className="home-status-list" aria-label="设备列表">
            {devices.map(device => (
              <li key={device.id}>
                <DeviceStatus device={device} connected={connected} identify identityAction={
                  <Popconfirm title="解绑这台电脑？" description="已经接收的任务会继续在电脑上执行。"
                    okText="解绑" cancelText="取消" onConfirm={() => unbind(device.id)}>
                    <Button size="small" danger type="text" aria-label={`解绑 ${device.name}`}>解绑</Button>
                  </Popconfirm>
                } />
              </li>
            ))}
          </ul>
        ) : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无已配对设备" />}
      </Card>
    </div>
  )
}
