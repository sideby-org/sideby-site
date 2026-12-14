import { t } from '../i18n'
import { useEffect, useState } from 'react'
import { BRAND, type ChatMessage } from '../content'

type Props = {
  messages: ChatMessage[]
  /** Plays the conversation when true; resets when false. */
  active: boolean
  /** Show every message at once (reduced motion, static fallback). */
  instant?: boolean
}

// Time each message appears (ms after activation). Sid "types" before replying.
const SCHEDULE = [250, 1500, 2300]
const TYPING_FROM = 750

function useReveal(active: boolean, count: number, instant: boolean) {
  const [shown, setShown] = useState(instant ? count : 0)
  const [typing, setTyping] = useState(false)

  useEffect(() => {
    if (instant) {
      setShown(count)
      return
    }
    if (!active) {
      setShown(0)
      setTyping(false)
      return
    }
    const timers = [
      ...SCHEDULE.slice(0, count).map((at, i) =>
        window.setTimeout(() => {
          setShown(i + 1)
          if (i === 1) setTyping(false)
        }, at),
      ),
      window.setTimeout(() => setTyping(true), TYPING_FROM),
    ]
    return () => timers.forEach(clearTimeout)
  }, [active, count, instant])

  return { shown, typing: typing && shown < 2 }
}

const Tick = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d="M1.5 8.5l3 3 6-7M6.5 11.5l1 1 6-8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export function ChatWindow({ messages, active, instant = false }: Props) {
  const { shown, typing } = useReveal(active, messages.length, instant)
  const visible = messages.slice(0, shown)

  return (
    <div className="chat" role="img" aria-label={`${t('chat.example')}: ${messages.map((m) => ('text' in m ? m.text : m.card.title)).join(' — ')}`}>
      <div className="chat-head" aria-hidden="true">
        <img className="chat-avatar" src="/sideby-icon.svg" alt="" width={34} height={34} />
        <div className="chat-who">
          <b>{BRAND.assistant}</b>
          <span>{t('chat.assistant')}</span>
        </div>
      </div>

      <div className="chat-log" aria-hidden="true">
        <span className="chat-day">{t('chat.today')}</span>
        {visible.map((m, i) => {
          const next = visible[i + 1]
          const lastOfRun = !next || next.from !== m.from
          const mine = m.from === 'you'
          const avatar = !mine && lastOfRun

          return (
            <div key={i} className={`msg-row${mine ? ' mine' : ''}`}>
              {!mine && (avatar ? <img className="chat-avatar" src="/sideby-icon.svg" alt="" width={24} height={24} /> : <span className="avatar-spacer" />)}
              {'text' in m ? (
                <div className={`bubble${mine ? ' mine' : ''}${lastOfRun ? ' tail' : ''}`}>
                  {m.text}
                  <span className="bubble-meta">
                    09:41
                    {mine && <Tick />}
                  </span>
                </div>
              ) : (
                <div className="chat-card">
                  <div className="chat-card-main">
                    <span className={`chat-card-icon tone-${m.card.tone}`}>{m.card.icon}</span>
                    <div>
                      <b>{m.card.title}</b>
                      <small>{m.card.detail}</small>
                    </div>
                  </div>
                  <span className="chat-card-action">{m.card.action}</span>
                </div>
              )}
            </div>
          )
        })}
        {typing && (
          <div className="msg-row">
            <img className="chat-avatar" src="/sideby-icon.svg" alt="" width={24} height={24} />
            <div className="bubble tail typing">
              <i />
              <i />
              <i />
            </div>
          </div>
        )}
      </div>

      <div className="chat-compose" aria-hidden="true">
        <span className="chat-compose-field">{t('chat.compose')}</span>
        <span className="chat-compose-send">
          <svg viewBox="0 0 16 16">
            <path d="M2 8h11M9 3.5L13.5 8 9 12.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </div>
  )
}
