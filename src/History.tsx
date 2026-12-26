import { useState } from 'react'
import { Button, ToggleButton, ToggleButtonGroup } from 'react-aria-components'
import { Trash2 } from 'lucide-react'
import type { Entry } from './storage'

const dateTime = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' })
export function timestamp(at: number) {
  return dateTime.format(at)
}

const ranges = new Map([
  ['7', '7 days'],
  ['30', '30 days'],
  ['0', 'All time'],
])

export function History({
  entries,
  onDelete,
}: {
  entries: Entry[]
  onDelete: (entry: Entry) => void
}) {
  const [range, setRange] = useState('0')
  const [limit, setLimit] = useState(5)
  const cutoff = new Date()
  cutoff.setHours(0, 0, 0, 0)
  cutoff.setDate(cutoff.getDate() - Number(range) + 1)
  const shown = range === '0' ? entries : entries.filter((entry) => entry.at >= cutoff.getTime())
  const points = shown.slice().reverse()
  return (
    <>
      <section className="panel chart">
        <div className="chart-head">
          <h2>Weight history</h2>
          <ToggleButtonGroup
            aria-label="Time range"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={[range]}
            onSelectionChange={(keys) => setRange(String([...keys][0]))}
          >
            {[...ranges].map(([id, label]) => (
              <ToggleButton key={id} id={id}>
                {label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>
        {points.length ? (
          <Plot key={range + entries[0].id} points={points} />
        ) : (
          <p className="no-entries">No entries in this period. Try a longer time range.</p>
        )}
      </section>
      <section className="panel log">
        <h2>Weight log</h2>
        <ul>
          {entries.slice(0, limit).map((entry) => (
            <li key={entry.id}>
              <time dateTime={new Date(entry.at).toISOString()}>{timestamp(entry.at)}</time>
              <strong>{entry.kg.toFixed(1)} kg</strong>
              <Button
                className="icon"
                aria-label={`Delete ${entry.kg} kg from ${timestamp(entry.at)}`}
                onPress={() => onDelete(entry)}
              >
                <Trash2 />
              </Button>
            </li>
          ))}
        </ul>
        {limit < entries.length && (
          <Button className="text" onPress={() => setLimit(limit + 20)}>
            Show more entries
          </Button>
        )}
      </section>
    </>
  )
}

function Plot({ points }: { points: Entry[] }) {
  const [hovered, setHovered] = useState<number>()
  const first = points[0]
  const last = points[points.length - 1]
  const selected = points[hovered ?? -1] ?? last
  const min = points.reduce((m, p) => Math.min(m, p.kg), first.kg)
  const max = points.reduce((m, p) => Math.max(m, p.kg), first.kg)
  const step = Math.max(0.5, Math.ceil((max - min) * 3) / 10)
  const center = Math.max(2 * step, Math.round((max + min) * 5) / 10)
  const x = (p: Entry) =>
    last.at === first.at ? 50 : ((p.at - first.at) / (last.at - first.at)) * 100
  const y = (p: Entry) => 50 - ((p.kg - center) / step) * 25
  const line = points.map((p) => `${x(p)},${y(p)}`).join(' ')
  const sameDay = new Date(first.at).toDateString() === new Date(last.at).toDateString()
  const tick = new Intl.DateTimeFormat(
    'en-US',
    sameDay
      ? { timeStyle: last.at - first.at < 60000 ? 'medium' : 'short' }
      : {
          month: 'short',
          day: 'numeric',
          year:
            new Date(last.at).getFullYear() !== new Date(first.at).getFullYear()
              ? 'numeric'
              : undefined,
        },
  )

  function locate(clientX: number, rect: DOMRect) {
    const target = ((clientX - rect.left) / rect.width) * 100
    let left = 0,
      right = points.length - 1
    while (left < right) {
      const mid = Math.floor((left + right) / 2)
      if (x(points[mid]) < target) left = mid + 1
      else right = mid
    }
    setHovered(left && target - x(points[left - 1]) < x(points[left]) - target ? left - 1 : left)
  }

  return (
    <>
      <p className="reading">
        <strong>{selected.kg.toFixed(1)} kg</strong>
        {timestamp(selected.at)}
      </p>
      <div
        className="plot"
        role="slider"
        tabIndex={0}
        aria-label="Weight by date"
        aria-valuemin={1}
        aria-valuemax={points.length}
        aria-valuenow={points.indexOf(selected) + 1}
        aria-valuetext={`${selected.kg} kg on ${timestamp(selected.at)}`}
        onPointerMove={(e) => locate(e.clientX, e.currentTarget.getBoundingClientRect())}
        onPointerDown={(e) => locate(e.clientX, e.currentTarget.getBoundingClientRect())}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') setHovered(undefined)
        }}
        onBlur={() => setHovered(undefined)}
        onKeyDown={(e) => {
          const i = points.indexOf(selected)
          const keys: Record<string, number> = {
            ArrowLeft: i - 1,
            ArrowDown: i - 1,
            ArrowRight: i + 1,
            ArrowUp: i + 1,
            Home: 0,
            End: points.length - 1,
          }
          if (Object.hasOwn(keys, e.key)) {
            e.preventDefault()
            setHovered(Math.max(0, Math.min(keys[e.key], points.length - 1)))
          }
        }}
      >
        {[2, 1, 0, -1, -2].map((n) => (
          <span key={n} className="gridline" style={{ top: 50 - n * 25 + '%' }}>
            <span>{(center + n * step).toFixed(1)}</span>
          </span>
        ))}
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <linearGradient id="fill" x2="0" y2="1">
              <stop stopColor="var(--green)" stopOpacity=".18" />
              <stop offset="1" stopColor="var(--green)" stopOpacity=".01" />
            </linearGradient>
          </defs>
          {points.length > 1 && (
            <>
              <polygon points={`0,100 ${line} 100,100`} fill="url(#fill)" />
              <polyline
                points={line}
                fill="none"
                stroke="var(--green)"
                vectorEffect="non-scaling-stroke"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            </>
          )}
        </svg>
        {points.length <= 30 &&
          points.map((p) => (
            <span className="dot" key={p.id} style={{ left: x(p) + '%', top: y(p) + '%' }} />
          ))}
        <span className="dot active" style={{ left: x(selected) + '%', top: y(selected) + '%' }} />
      </div>
      {points.length > 1 ? (
        <div className="axis">
          <span>{tick.format(first.at)}</span>
          <span>{tick.format(last.at)}</span>
        </div>
      ) : (
        <p className="hint">Log another weight to see your trend.</p>
      )}
    </>
  )
}
