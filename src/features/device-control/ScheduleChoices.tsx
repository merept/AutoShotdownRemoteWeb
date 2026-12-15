import { Button, Popover, Space } from 'antd'
import { useEffect, useState } from 'react'
import { powerChoice } from './powerAction'
import { scheduleLabel, selectableTimes } from './scheduleLabels'
import type { Entry, Snapshot } from './types'

export default function ScheduleChoices({ dated, snapshot, onSelect }: {
  dated: boolean
  snapshot: Snapshot | null
  onSelect: (entry: Entry) => void
}) {
  const [touch, setTouch] = useState(() => matchMedia('(hover: none)').matches)
  useEffect(() => {
    const media = matchMedia('(hover: none)')
    const update = () => setTouch(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  const groups = [
    { title: '预设', history: false, values: selectableTimes(dated ? snapshot?.datetimePresets : snapshot?.countdownPresets, dated) },
    { title: '最近使用', history: true, values: selectableTimes(dated ? snapshot?.datetimeHistory : snapshot?.countdownHistory, dated) },
  ]

  return (
    <div className="schedule-choices">
      {groups.filter(group => group.values.length).map(group => (
        <div role="group" aria-label={group.title} className="schedule-choice-row" key={group.title}>
          <span className="muted">{group.title}</span>
          <Space wrap>
            {group.values.map(entry => {
              const seconds = typeof entry === 'number' ? entry : entry.seconds
              const button = <Button size="small" key={seconds} onClick={() => onSelect(entry)}>
                {scheduleLabel(seconds, dated, group.history)}
              </Button>
              if (typeof entry === 'number') return button
              return (
                <Popover key={seconds} trigger={touch ? 'click' : ['hover', 'focus']} mouseLeaveDelay={0}
                  classNames={{ root: 'schedule-tooltip' }} content={
                  <>
                    <div>{powerChoice(entry.action, entry.force).label}</div>
                    {entry.skipWhenBusy && <div>全屏时跳过</div>}
                  </>
                }>{button}</Popover>
              )
            })}
          </Space>
        </div>
      ))}
    </div>
  )
}
