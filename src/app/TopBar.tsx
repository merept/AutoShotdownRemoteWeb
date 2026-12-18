import { CalendarOutlined, ClockCircleFilled, ClockCircleOutlined, PoweroffOutlined } from '@ant-design/icons'
import { Menu } from 'antd'
import type { ReactNode } from 'react'
import { controlPages, modes, type Page } from './navigation'

const icons = { immediate: PoweroffOutlined, countdown: ClockCircleOutlined, datetime: CalendarOutlined }

export default function TopBar({ page, enabled, account }: { page: Page; enabled: boolean; account: ReactNode }) {
  return (
    <header className="web-header">
      <div className="web-header-content">
        <a className="web-brand" href="#/" aria-current={page === 'home' ? 'page' : undefined}>
          <ClockCircleFilled className="web-brand-icon" aria-hidden />
          <span>自动关机</span>
        </a>
        <nav aria-label="关机功能" className="web-nav">
          <Menu mode="horizontal" selectedKeys={page === 'home' ? [] : [page]} onClick={({ key }) => {
            const mode = modes.find(value => value === key)
            if (enabled && mode) window.location.hash = controlPages[mode].path
          }} items={modes.map(mode => {
            const Icon = icons[mode]
            return {
              key: mode,
              icon: <Icon aria-hidden />,
              disabled: !enabled,
              label: enabled ? <a href={controlPages[mode].path} aria-current={page === mode ? 'page' : undefined}>
                {controlPages[mode].label}
              </a> : controlPages[mode].label,
            }
          })} />
        </nav>
        {account}
      </div>
    </header>
  )
}
