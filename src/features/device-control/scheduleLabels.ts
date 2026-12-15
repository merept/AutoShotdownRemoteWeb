import type { Entry } from './types'

export const durationFields = [
  { key: 'hours', label: '小时' },
  { key: 'minutes', label: '分钟' },
  { key: 'seconds', label: '秒' },
] as const

const daySeconds = 86_400

export function durationParts(seconds: number) {
  return { hours: Math.floor(seconds / 3600), minutes: Math.floor(seconds / 60) % 60, seconds: seconds % 60 }
}

function clock(seconds: number) {
  const { hours, minutes, seconds: remainder } = durationParts(seconds)
  return [hours, minutes, remainder].map(value => String(value).padStart(2, '0')).join(':')
}

export function scheduleLabel(seconds: number, dated: boolean, history: boolean) {
  const days = Math.floor(seconds / daySeconds)
  if (dated) {
    const day = days === 0 ? '今日' : '明日'
    const time = clock(seconds % daySeconds)
    return `${day} ${seconds % 60 === 0 ? time.slice(0, 5) : time}`
  }
  if (!history && seconds % 3600 === 0) return `${seconds / 3600} 小时`
  if (!history && seconds < 3600 && seconds % 60 === 0) return `${seconds / 60} 分钟`
  return `${days ? `${days}天 ` : ''}${clock(seconds % daySeconds)}`
}

export function selectableTimes(entries: Entry[] | undefined, dated: boolean) {
  return (entries ?? []).filter(entry => {
    const seconds = typeof entry === 'number' ? entry : entry.seconds
    return dated ? seconds >= 0 && seconds < 2 * daySeconds : seconds > 0
  })
}

export function deviceDate(zone: string, seconds: number) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date())
  const number = (type: string) => Number(parts.find(part => part.type === type)?.value)
  return new Date(Date.UTC(number('year'), number('month') - 1, number('day'), 0, 0, seconds))
    .toISOString().slice(0, 19)
}
