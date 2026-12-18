export type Profile = { id: string; email: string; displayName: string }

export class AccountError extends Error {
  constructor(readonly status: number) {
    super('账号请求失败')
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch('/api' + path, { cache: 'no-store', ...init })
  if (!response.ok) throw new AccountError(response.status)
  const body = await response.text()
  return (body ? JSON.parse(body) : undefined) as T
}

export function accountProfile() {
  return request<Profile>('/account/me')
}

export async function accountWrite<T>(path: string, method: string, body?: object) {
  const csrf = await request<{ headerName: string; token: string }>('/auth/csrf')
  return request<T>(path, {
    method,
    headers: { [csrf.headerName]: csrf.token, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
}

export function errorMessage(error: unknown, invalid: string) {
  if (error instanceof AccountError) {
    if (error.status === 400 || error.status === 401) return invalid
    if (error.status === 429) return '操作过于频繁，请稍后重试。'
    if (error.status === 503) return '邮件服务暂不可用，请稍后重试。'
    if (error.status === 403) return '请求校验未通过，请重试。'
  }
  return '请求失败，请检查服务连接后重试。'
}
