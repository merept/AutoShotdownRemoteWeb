import { EllipsisOutlined } from '@ant-design/icons'
import { Button, Checkbox, Dropdown, type MenuProps } from 'antd'
import { useState } from 'react'
import { powerChoice, powerChoices, supportsPower } from './powerAction'
import type { PowerCapabilities, PowerOptions } from './types'

export default function PowerActions({ options, capabilities, immediate, disabled, busy, invalid, onChange, onStart }: {
  options: PowerOptions
  capabilities?: PowerCapabilities
  immediate: boolean
  disabled: boolean
  busy: boolean
  invalid: boolean
  onChange: (options: PowerOptions) => void
  onStart: () => void
}) {
  const [open, setOpen] = useState(false)
  const selected = powerChoice(options.action, options.force)
  const Icon = selected.Icon
  const title = immediate ? `立即${selected.label}` : `开始${selected.label}任务`
  const choices = powerChoices.filter(item => item !== selected)
  const entry = (item: typeof selected) => ({
    key: item.label,
    icon: <item.Icon aria-hidden />,
    label: supportsPower(item.action, capabilities) ? item.label : `${item.label}（设备不可用）`,
    danger: item.force,
    disabled: !supportsPower(item.action, capabilities),
  })
  const items: MenuProps['items'] = [
    ...choices.filter(choice => !choice.force).map(entry),
    { type: 'divider', className: 'power-action-divider' },
    ...choices.filter(choice => choice.force).map(entry),
    { type: 'divider' },
    {
      key: 'skip',
      label: <Checkbox checked={options.skipWhenBusy} onClick={event => event.stopPropagation()}
        onChange={event => onChange({ ...options, skipWhenBusy: event.target.checked })}>
        全屏时跳过{selected.label}
      </Checkbox>,
    },
  ]

  return (
    <div className="power-actions">
      <Button type="primary" size="large" danger={selected.force} icon={<Icon aria-hidden />} loading={busy}
        disabled={disabled || invalid || !supportsPower(options.action, capabilities)} onClick={onStart}>
        {title}
      </Button>
      <Dropdown open={open} onOpenChange={(shown, { source }) => { if (source === 'trigger') setOpen(shown) }}
        placement="bottomRight" trigger={['click']} disabled={disabled || busy}
        menu={{ items, onClick: ({ key }) => {
          if (key === 'skip') {
            onChange({ ...options, skipWhenBusy: !options.skipWhenBusy })
            return
          }
          const choice = choices.find(item => item.label === key)
          if (choice && supportsPower(choice.action, capabilities)) {
            onChange({ ...options, action: choice.action, force: choice.force })
            setOpen(false)
          }
        } }}>
        <Button size="large" aria-label="更多电源选项" icon={<EllipsisOutlined />} disabled={disabled || busy} />
      </Dropdown>
    </div>
  )
}
