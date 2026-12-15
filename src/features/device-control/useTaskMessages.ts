import { App } from 'antd'
import { useEffect, useRef } from 'react'
import { powerChoice } from './powerAction'
import type { Device } from './types'

type ShownNotices = { taskId?: string; status?: string }

export function useTaskMessages(devices: Device[], controlDeviceId?: string) {
  const { message } = App.useApp()
  const shown = useRef(new Map<string, ShownNotices>())

  useEffect(() => {
    for (const id of shown.current.keys()) {
      if (devices.some(device => device.id === id)) {
        continue
      }
      message.destroy(`task:${id}`)
      message.destroy(`task-status:${id}`)
      shown.current.delete(id)
    }

    for (const { id, snapshot } of devices) {
      if (!snapshot) {
        continue
      }
      const notices = shown.current.get(id) ?? {}
      const { task, status, message: content } = snapshot.task
      const taskKey = `task:${id}`
      const statusKey = `task-status:${id}`

      if (notices.taskId && notices.taskId !== task?.id) {
        message.destroy(taskKey)
        notices.taskId = undefined
      }
      if (controlDeviceId === id && task && notices.taskId !== task.id) {
        const label = powerChoice(task.action, task.force).label
        const warning = task.action === 'sleep' || task.action === 'hibernate'
          ? `到时电脑将进入${label}状态` : `到时将${label}，请保存工作`
        notices.taskId = task.id
        void message.warning({ key: taskKey, content: warning })
      }

      const type = status === 'error' ? 'error' : 'warning'
      if (!content && notices.status) {
        message.destroy(statusKey)
        notices.status = undefined
      } else if (content && (!controlDeviceId || controlDeviceId === id)) {
        const identity = `${type}:${content}`
        if (notices.status !== identity) {
          notices.status = identity
          void message.open({ key: statusKey, type, content })
        }
      }
      shown.current.set(id, notices)
    }
  }, [controlDeviceId, devices, message])
}
