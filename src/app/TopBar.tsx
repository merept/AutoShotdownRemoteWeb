import { CalendarOutlined, ClockCircleOutlined, PoweroffOutlined } from '@ant-design/icons'
import { Menu } from 'antd'
import { controlPages, modes, type Page } from './navigation'

const icons = { immediate: PoweroffOutlined, countdown: ClockCircleOutlined, datetime: CalendarOutlined }

export default function TopBar({ page, enabled, onNavigate }: { page: Page; enabled: boolean; onNavigate: (page: Page) => void }) {
  return (
    <header className="web-header">
      <div className="web-header-content">
        <a className="web-brand" href="/" aria-current={page === 'home' ? 'page' : undefined} onClick={event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
          event.preventDefault()
          onNavigate('home')
        }}>
          <img className="web-brand-icon" src="/logo.png" alt="" />
          <span>自动关机</span>
        </a>
        <nav aria-label="关机功能" className="web-nav">
          <Menu mode="horizontal" selectedKeys={page === 'home' ? [] : [page]} onClick={({ key, domEvent }) => {
            const mode = modes.find(value => value === key)
            if (!enabled || !mode || domEvent.ctrlKey || domEvent.metaKey || domEvent.shiftKey || domEvent.altKey) return
            domEvent.preventDefault()
            onNavigate(mode)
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
      </div>
    </header>
  )
}
