export const controlPages = {
  immediate: { path: '#/immediate', label: '立即关机' },
  countdown: { path: '#/countdown', label: '倒计时关机' },
  datetime: { path: '#/datetime', label: '定时关机' },
} as const

export type ControlMode = keyof typeof controlPages
export type Page = 'home' | ControlMode | 'login' | 'register' | 'account'
export const modes: ControlMode[] = ['immediate', 'countdown', 'datetime']

export function currentPage(): Page {
  if (window.location.hash === '#/login') return 'login'
  if (window.location.hash === '#/register') return 'register'
  if (window.location.hash === '#/account') return 'account'
  return modes.find(mode => controlPages[mode].path === window.location.hash) ?? 'home'
}

export function isControlPage(page: Page): page is ControlMode {
  return modes.some(mode => mode === page)
}
