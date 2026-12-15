import { ClockCircleOutlined, MoonOutlined, PoweroffOutlined, RedoOutlined, ReloadOutlined, ThunderboltOutlined } from '@ant-design/icons'
import type { PowerAction, PowerCapabilities, PowerOptions } from './types'

export const powerChoices = [
  { action: 'shutdown', force: false, label: '关机', Icon: PoweroffOutlined },
  { action: 'restart', force: false, label: '重启', Icon: ReloadOutlined },
  { action: 'sleep', force: false, label: '睡眠', Icon: MoonOutlined },
  { action: 'hibernate', force: false, label: '休眠', Icon: ClockCircleOutlined },
  { action: 'shutdown', force: true, label: '强制关机', Icon: ThunderboltOutlined },
  { action: 'restart', force: true, label: '强制重启', Icon: RedoOutlined },
] as const

export function powerChoice(action: PowerAction = 'shutdown', force = false) {
  return powerChoices.find(choice => choice.action === action && choice.force === force) ?? powerChoices[0]
}

export function supportsPower(action: PowerAction, capabilities?: PowerCapabilities) {
  return action !== 'sleep' && action !== 'hibernate' || capabilities?.[action] === true
}

export const defaultPower: PowerOptions = { action: 'shutdown', force: false, skipWhenBusy: false }
