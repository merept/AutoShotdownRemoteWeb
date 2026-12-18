import type { Rule } from 'antd/es/form'
import { createElement } from 'react'

export const emailRules: Rule[] = [
  { required: true, message: '请输入邮箱。' },
  { type: 'email', message: '请输入有效的邮箱地址。' },
]

export const newPasswordRules: Rule[] = [
  { required: true, message: '请输入密码。' },
  { pattern: /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])[A-Za-z0-9!@#$%^&*._-]{8,128}$/,
    message: createElement('span', { style: { display: 'block', whiteSpace: 'pre-line', paddingBottom: 8 } },
      '• 密码须为 8 到 128 位\n• 须包含大写字母、小写字母和数字\n• 可用符号 !@#$%^&*._-') },
]

export const displayNameRules: Rule[] = [
  { required: true, whitespace: true, message: '请输入昵称。' },
  { validator: (_, value: string | undefined) => {
    if (!value || Array.from(value.trim()).length <= 40) return Promise.resolve()
    return Promise.reject(new Error('昵称最多 40 个字符。'))
  } },
]
