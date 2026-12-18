import { AccountError, accountWrite } from '../features/account/api'

export async function api<T>(path: string, body?: object, method = body ? 'POST' : 'GET'): Promise<T> {
  try {
    if (method !== 'GET') return await accountWrite<T>(path, method, body)
    const response = await fetch('/api' + path, { cache: 'no-store' })
    if (!response.ok) throw new AccountError(response.status)
    return await response.json() as T
  } catch (error) {
    const status = error instanceof AccountError ? error.status : 0
    if (status === 401) window.dispatchEvent(new Event('account-session-ended'))
    const messages: Record<number, string> = {
      400: '输入无效或 PIN 已过期。',
      401: '登录已失效，请重新登录。',
      403: '设备授权已失效。',
      404: '配对请求已过期，请重新生成 PIN。',
      409: '这台电脑已绑定。若需切换账号，请先在桌面端解绑。',
      429: '尝试次数过多，请稍后重试。',
      503: '设备离线。',
      504: '客户端回执超时，执行结果未知。',
    }
    throw new Error(messages[status] ?? '请求失败，请稍后重试。')
  }
}
