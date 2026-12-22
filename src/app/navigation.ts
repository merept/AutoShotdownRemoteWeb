export const controlPages = {
  immediate: { path: '/immediate', label: '立即关机' },
  countdown: { path: '/countdown', label: '倒计时关机' },
  datetime: { path: '/datetime', label: '定时关机' },
} as const

export type ControlMode = keyof typeof controlPages
export type Page = 'home' | ControlMode
export const modes: ControlMode[] = ['immediate', 'countdown', 'datetime']

export function currentPage(): Page {
  return modes.find(mode => controlPages[mode].path === window.location.pathname) ?? 'home'
}
