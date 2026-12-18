import { UserOutlined } from '@ant-design/icons'
import { Button, Dropdown } from 'antd'
import type { Profile } from './api'

export default function AccountEntry({ profile, loading, busy, onLogin, onLogout }: {
  profile: Profile | null
  loading: boolean
  busy: boolean
  onLogin: () => void
  onLogout: () => void
}) {
  if (!profile) {
    return <Button className="account-entry" type="text" icon={<UserOutlined aria-hidden />} loading={loading}
      aria-label="登录" onClick={onLogin}><span className="account-entry-name">登录</span></Button>
  }

  return (
    <Dropdown trigger={['click']} placement="bottomRight" menu={{
      items: [
        { key: 'name', label: profile.displayName, disabled: true },
        { key: 'account', label: <a href="#/account">我的账号</a> },
        { key: 'logout', label: '退出登录', disabled: busy, danger: true },
      ],
      onClick: ({ key }) => {
        if (key === 'account') window.location.hash = '#/account'
        if (key === 'logout') onLogout()
      },
    }}>
      <Button className="account-entry" type="text" icon={<UserOutlined aria-hidden />} aria-label="账号菜单">
        <span className="account-entry-name">{profile.displayName}</span>
      </Button>
    </Dropdown>
  )
}
