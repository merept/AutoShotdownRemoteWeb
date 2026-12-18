import { App, Button, Card, Form, Input } from 'antd'
import { useEffect, useRef, useState } from 'react'
import { accountWrite, errorMessage, type Profile } from './api'
import { displayNameRules, emailRules, newPasswordRules } from './credentials'

type Fields = { email: string; password: string; code?: string; displayName?: string }

export default function CredentialsPage({ registering, email, onLogin, onRegistered }: {
  registering: boolean
  email?: string
  onLogin: (profile: Profile) => void
  onRegistered: (email: string) => void
}) {
  const [form] = Form.useForm<Fields>()
  const { message } = App.useApp()
  const [busy, setBusy] = useState(false)
  const [sending, setSending] = useState(false)
  const [remaining, setRemaining] = useState(0)
  const sentEmail = useRef<string | null>(null)
  const deadline = useRef(0)
  const selectedEmail = Form.useWatch('email', form)?.trim().toLowerCase()
  const codeSent = !!selectedEmail && sentEmail.current === selectedEmail
  const coolingDown = remaining > 0

  useEffect(() => {
    if (!coolingDown) return
    const timer = setInterval(() => setRemaining(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000))), 250)
    return () => clearInterval(timer)
  }, [coolingDown])

  async function sendCode() {
    let validated: Partial<Fields>
    try {
      validated = await form.validateFields(['email'])
    } catch {
      return
    }
    const address = validated.email!.trim().toLowerCase()
    setSending(true)
    try {
      await accountWrite('/auth/registration-code', 'POST', { email: address })
      sentEmail.current = address
      deadline.current = Date.now() + 60_000
      setRemaining(60)
      void message.info('如该邮箱可注册，验证码将发送至邮箱，10 分钟内有效。')
    } catch (error) {
      void message.error(errorMessage(error, '请检查邮箱地址。'))
    } finally {
      setSending(false)
    }
  }

  async function submit(values: Fields) {
    setBusy(true)
    try {
      if (registering) {
        await accountWrite('/auth/register', 'POST', values)
        void message.success('注册成功，请登录。')
        onRegistered(values.email.trim())
      } else {
        const profile = await accountWrite<Profile>('/auth/login', 'POST', values)
        void message.success('已登录。')
        onLogin(profile)
      }
    } catch (error) {
      void message.error(errorMessage(error, registering ? '注册未完成，请检查验证码和账号信息。' : '邮箱或密码错误。'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card className="credentials-card" title={registering ? '注册账号' : '登录'}>
      <Form form={form} layout="vertical" initialValues={{ email }} onFinish={submit}>
        <Form.Item name="email" label="邮箱" rules={emailRules}>
          <Input inputMode="email" autoComplete="username" onChange={() => {
            form.setFieldValue('code', undefined)
          }} />
        </Form.Item>
        {registering && <>
          <div className="verification-row">
            <Form.Item name="code" label="邮箱验证码" rules={[
              { required: true, pattern: /^\d{8}$/, message: '请输入 8 位验证码。' }
            ]}>
              <Input inputMode="numeric" autoComplete="one-time-code" maxLength={8} />
            </Form.Item>
            <Button loading={sending} disabled={busy || (codeSent && remaining > 0)} onClick={() => void sendCode()}>
              {codeSent && remaining ? `${remaining} 秒后重发` : '发送验证码'}
            </Button>
          </div>
          <Form.Item name="displayName" label="昵称" rules={displayNameRules}>
            <Input autoComplete="nickname" />
          </Form.Item>
        </>}
        <Form.Item name="password" label="密码" rules={registering ? newPasswordRules : [{ required: true, message: '请输入密码。' }]}>
          <Input.Password autoComplete={registering ? 'new-password' : 'current-password'} />
        </Form.Item>
        <Button type="primary" htmlType="submit" loading={busy} block>{registering ? '注册' : '登录'}</Button>
      </Form>
      <div className="credentials-footer"><a href={registering ? '#/login' : '#/register'}>
        {registering ? '返回登录' : '注册账号'}
      </a></div>
    </Card>
  )
}
