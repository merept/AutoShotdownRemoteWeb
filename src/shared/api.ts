export async function api<T>(path: string, body?: object): Promise<T> {
  const response = await fetch('/api' + path, body ? {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Remote-Control': '1' },
    body: JSON.stringify(body),
  } : { cache: 'no-store' })

  if (!response.ok) {
    const messages: Record<number, string> = {
      400: '输入无效或 PIN 已过期。',
      403: '设备授权已失效。',
      429: '尝试次数过多，请稍后重试。',
      503: '设备离线。',
      504: '客户端回执超时，执行结果未知。',
    }
    throw new Error(messages[response.status] ?? '请求失败，请稍后重试。')
  }

  const text = await response.text()
  return (text ? JSON.parse(text) : undefined) as T
}
