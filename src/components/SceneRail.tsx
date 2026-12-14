import { t } from '../i18n'
type Stop = { id: string; label: string }

type Props = {
  stops: Stop[]
  current: number
  /** 0..1 through all stops. */
  progress: number
  onSelect: (index: number) => void
}

export function SceneRail({ stops, current, progress, onSelect }: Props) {
  return (
    <nav className="rail" aria-label={t('nav.sections')} style={{ ['--progress' as string]: progress }}>
      <span className="rail-track" aria-hidden="true" />
      <span className="rail-fill" aria-hidden="true" />
      <ol>
        {stops.map((s, i) => (
          <li key={s.id}>
            <button
              type="button"
              className="rail-stop"
              aria-label={s.label}
              aria-current={i === current ? 'step' : undefined}
              data-state={i < current ? 'done' : undefined}
              onClick={() => onSelect(i)}
            >
              <span className="rail-label">{s.label}</span>
              <span className="rail-dot" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}
