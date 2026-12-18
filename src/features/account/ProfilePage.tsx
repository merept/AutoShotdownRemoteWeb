import { App, Button, Card, Form, Input } from 'antd'
import { useState } from 'react'
import { AccountError, accountWrite, errorMessage, type Profile } from './api'
import { displayNameRules, newPasswordRules } from './credentials'

export default function ProfilePage({ profile, onUpdate, onSessionEnded }: {
  profile: Profile
  onUpdate: (profile: Profile) => void
  onSessionEnded: () => void
}) {
  const { message } = App.useApp()
  const [busy, setBusy] = useState<'name' | 'password' | null>(null)
  const [expanded, setExpanded] = useState(false)

  function report(error: unknown, invalid: string) {
    if (error instanceof AccountError && error.status === 401) {
      void message.warning('登录已失效，请重新登录。')
      onSessionEnded()
    } else {
      void message.error(errorMessage(error, invalid))
    }
  }

  async function saveName({ displayName }: { displayName: string }) {
    setBusy('name')
    try {
      onUpdate(await accountWrite<Profile>('/account/me', 'PATCH', { displayName: displayName.trim() }))
      void message.success('昵称已保存。')
    } catch (error) {
      report(error, '请检查昵称。')
    } finally {
      setBusy(null)
    }
  }

  async function changePassword({ currentPassword, newPassword }: { currentPassword: string; newPassword: string }) {
    setBusy('password')
    try {
      await accountWrite('/account/me/password', 'PUT', { currentPassword, newPassword })
      void message.success('密码已修改，请用新密码登录。')
      onSessionEnded()
    } catch (error) {
      report(error, '请检查当前密码，并确认新密码与当前密码不同。')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="account-profile">
      <Card title="我的账号">
        <Form layout="vertical" initialValues={{ displayName: profile.displayName }} onFinish={saveName}>
          <Form.Item label="邮箱" htmlFor="account-email">
            <Input id="account-email" value={profile.email} readOnly />
          </Form.Item>
          <Form.Item label="昵称" name="displayName" rules={displayNameRules}>
            <Input autoComplete="nickname" />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={busy === 'name'} disabled={busy === 'password'}>保存昵称</Button>
        </Form>
      </Card>
      <Card title="修改密码">
        {expanded ? (
          <Form layout="vertical" onFinish={changePassword}>
            <Form.Item label="当前密码" name="currentPassword" rules={[{ required: true, message: '请输入当前密码。' }]}>
              <Input.Password autoComplete="current-password" />
            </Form.Item>
            <Form.Item label="新密码" name="newPassword" rules={newPasswordRules}>
              <Input.Password autoComplete="new-password" />
            </Form.Item>
            <Form.Item label="确认新密码" name="confirmation" dependencies={['newPassword']} rules={[
              { required: true, message: '请再次输入新密码。' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  return !value || value === getFieldValue('newPassword') ? Promise.resolve() : Promise.reject(new Error('两次输入的密码不一致。'))
                },
              }),
            ]}>
              <Input.Password autoComplete="new-password" />
            </Form.Item>
            <div className="account-actions">
              <Button type="primary" htmlType="submit" loading={busy === 'password'} disabled={busy === 'name'}>保存新密码</Button>
              <Button disabled={!!busy} onClick={() => setExpanded(false)}>取消</Button>
            </div>
          </Form>
        ) : <Button onClick={() => setExpanded(true)}>修改密码</Button>}
      </Card>
    </div>
  )
}
