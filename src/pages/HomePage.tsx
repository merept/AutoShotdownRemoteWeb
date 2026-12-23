import { CloseOutlined } from '@ant-design/icons'
import { App, Button, Card, Empty, Popconfirm, Skeleton } from 'antd'
import DeviceStatus from '../features/device-control/DeviceStatus'
import type { Device } from '../features/device-control/types'
import PairingForm from '../features/pairing/PairingForm'
import { api } from '../shared/api'

type Props = {
  devices: Device[]
  ready: boolean
  connected: boolean
  reconnect: () => void
  consumeLinkPin: () => string | undefined
}

export default function HomePage({ devices, ready, connected, reconnect, consumeLinkPin }: Props) {
  const { message } = App.useApp()

  async function removeDevice(id: string) {
    try {
      await api('/devices/' + encodeURIComponent(id) + '/revoke', {})
      reconnect()
      void message.success('设备已删除。')
    } catch (error) {
      void message.error(error instanceof Error ? error.message : String(error))
    }
  }

  return (
    <div className="home-grid">
      <Card title="设备配对">
        {ready ? <PairingForm deviceCount={devices.length} reconnect={reconnect} consumeLinkPin={consumeLinkPin} />
          : <Skeleton active paragraph={{ rows: 1 }} />}
      </Card>
      <Card title="设备状态">
        {devices.length ? (
          <ul className="home-status-list" aria-label="设备列表">
            {devices.map(device => (
              <li key={device.id}>
                <DeviceStatus device={device} connected={connected} identify identityAction={
                  <Popconfirm title="删除这台设备？" description="已接收的任务仍会在本机继续执行。"
                    okText="删除" cancelText="取消" onConfirm={() => removeDevice(device.id)}>
                    <Button
                      size="small"
                      type="text"
                      danger
                      style={{ width: 20, minWidth: 20, height: 20, padding: 0 }}
                      aria-label={`删除 ${device.name}`}
                      icon={<CloseOutlined style={{ fontSize: 10 }} />}
                    />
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
