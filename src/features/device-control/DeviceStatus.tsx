import { Badge, Tag, Typography } from 'antd'
import type { ReactNode } from 'react'
import { powerChoice } from './powerAction'
import type { Device } from './types'
import DeviceAlias from './DeviceAlias'

export default function DeviceStatus({ device, connected, identify, identityAction }: {
  device: Device
  connected: boolean
  identify?: boolean
  identityAction?: ReactNode
}) {
  const snapshot = device.snapshot
  const task = snapshot?.task.task

  return (
    <div className="device-status">
      <div className="device-status-heading">
        <span className="device-identity">
          {identify ? <DeviceAlias device={device} /> : <Typography.Text strong>{device.name}</Typography.Text>}
          {identify && <span className="device-id-actions">
            <Typography.Text type="secondary" className="device-id">· {device.id.slice(0, 8)}</Typography.Text>
            {identityAction}
          </span>}
        </span>
        <Badge status={connected && device.online ? 'success' : 'default'}
          text={connected ? device.online ? '在线' : '离线' : '状态未知'} />
      </div>
      {task ? (
        <div className="task-status">
          <Tag color={snapshot.task.status === 'executing' ? 'orange' : 'blue'}>
            {snapshot.task.status === 'executing' ? '执行中' : '计时中'}
          </Tag>
          <Typography.Text>预计{powerChoice(task.action, task.force).label} {new Date(task.targetAt)
            .toLocaleString('zh-CN', { timeZone: snapshot.timezone })}</Typography.Text>
        </div>
      ) : (
        <Typography.Text type="secondary">
          {connected && device.online && snapshot ? '当前没有待执行任务' : '等待设备状态同步'}
        </Typography.Text>
      )}
    </div>
  )
}
