import { Badge, Tag, Typography } from 'antd'
import { powerChoice } from './powerAction'
import type { Device } from './types'

export default function DeviceStatus({ device, connected, identify }: { device: Device; connected: boolean; identify?: boolean }) {
  const snapshot = device.snapshot
  const task = snapshot?.task.task

  return (
    <div className="device-status">
      <div className="device-status-heading">
        <span>
          <Typography.Text strong>{device.name}</Typography.Text>
          {identify && <Typography.Text type="secondary" className="device-id"> · {device.id.slice(0, 8)}</Typography.Text>}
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
