import { useId, useLayoutEffect, useRef, useState, type FormEvent } from 'react'

import { TOPICS, sendEnquiry, validate, type Values } from '../contact'

const ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT
type Status = 'idle' | 'sending' | 'sent' | 'error'

const EMPTY: Values = { name: '', email: '', topic: TOPICS[0], message: '', consent: false, company: '' }

function reveal(element: HTMLElement | null) {
  element?.focus({ preventScroll: true })
  element?.scrollIntoView({ block: 'center', behavior: 'instant' })
}

export function ContactForm() {
  const id = useId()
  const [values, setValues] = useState<Values>(EMPTY)
  const errors = validate(values)
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({})
  const [status, setStatus] = useState<Status>('idle')
  const formRef = useRef<HTMLFormElement>(null)
  const resultRef = useRef<HTMLDivElement>(null)
  const restarting = useRef(false)

  useLayoutEffect(() => {
    if (status === 'sent' || status === 'error') reveal(resultRef.current)
    if (status === 'idle' && restarting.current) {
      restarting.current = false
      reveal(formRef.current?.querySelector<HTMLInputElement>('[name="name"]') ?? null)
    }
  }, [status])

  if (!ENDPOINT) {
    return <p className="form-card">Contact options are coming soon.</p>
  }

  const set = <K extends keyof Values>(key: K, val: Values[K]) => {
    setValues((current) => ({ ...current, [key]: val }))
  }
  const blur = (key: keyof Values) => {
    setTouched((t) => ({ ...t, [key]: true }))
  }
  const err = (key: keyof Values) => (touched[key] ? errors[key] : undefined)
  const fid = (key: string) => `${id}-${key}`

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (status === 'sending') return
    if (values.company) {
      if (status === 'error') reveal(resultRef.current)
      setStatus('error')
      return
    }
    setTouched({ name: true, email: true, message: true, consent: true })
    const first = (Object.keys(errors) as (keyof Values)[])[0]
    if (first) {
      const field = formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)
      if (first === 'consent') {
        field?.focus({ preventScroll: true })
        field?.closest('.consent')?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      } else {
        reveal(field ?? null)
      }
      return
    }
    setStatus('sending')
    try {
      await sendEnquiry(ENDPOINT, values)
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <div ref={resultRef} tabIndex={-1} className="form-card confirmation" role="status" aria-live="polite">
        <div className="form-success">
          <img src="/sideby-icon.svg" alt="" width={64} height={64} />
          <h3>Message sent — thank you!</h3>
          <p>We’ll get back to you at {values.email.trim()}, usually within two working days.</p>
          <div className="confirmation-actions">
            {import.meta.env.VITE_APP_ORIGIN && (
              <a className="btn btn-primary" href={import.meta.env.VITE_APP_ORIGIN} referrerPolicy="no-referrer">Try Sideby</a>
            )}
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                restarting.current = true
                setValues(EMPTY)
                setTouched({})
                setStatus('idle')
              }}
            >
              Send another message
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <form ref={formRef} className="form-card" onSubmit={onSubmit} noValidate aria-describedby={status === 'error' ? fid('alert') : undefined}>
      {status === 'error' && (
        <div ref={resultRef} tabIndex={-1} className="form-alert error" role="alert" id={fid('alert')}>
          <span aria-hidden="true">⚠️</span>
          <span>
            We couldn’t confirm your message was sent. Please try again in a moment.
          </span>
        </div>
      )}

      <div className="form-grid">
        <div className="field">
          <label htmlFor={fid('name')}>Your name</label>
          <input
            id={fid('name')}
            name="name"
            className="input"
            autoComplete="name"
            maxLength={100}
            value={values.name}
            onChange={(e) => set('name', e.target.value)}
            onBlur={() => blur('name')}
            aria-invalid={!!err('name')}
            aria-describedby={err('name') ? fid('name-err') : undefined}
            placeholder="Alex Martin"
          />
          {err('name') && <p className="field-error" id={fid('name-err')}>{err('name')}</p>}
        </div>

        <div className="field">
          <label htmlFor={fid('email')}>Email</label>
          <input
            id={fid('email')}
            name="email"
            type="email"
            inputMode="email"
            className="input"
            autoComplete="email"
            value={values.email}
            onChange={(e) => set('email', e.target.value)}
            onBlur={() => blur('email')}
            aria-invalid={!!err('email')}
            aria-describedby={err('email') ? fid('email-err') : undefined}
            placeholder="you@example.com"
          />
          {err('email') && <p className="field-error" id={fid('email-err')}>{err('email')}</p>}
        </div>

        <div className="field full">
          <label htmlFor={fid('topic')}>What’s it about?</label>
          <select id={fid('topic')} name="topic" className="input" value={values.topic} onChange={(e) => set('topic', e.target.value)}>
            {TOPICS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>

        <div className="field full">
          <label htmlFor={fid('message')}>Message</label>
          <textarea
            id={fid('message')}
            name="message"
            className="input"
            maxLength={3000}
            value={values.message}
            onChange={(e) => set('message', e.target.value)}
            onBlur={() => blur('message')}
            aria-invalid={!!err('message')}
            aria-describedby={err('message') ? fid('message-err') : fid('message-hint')}
            placeholder="Tell us about your street, your idea, or your question…"
          />
          {err('message') ? (
            <p className="field-error" id={fid('message-err')}>{err('message')}</p>
          ) : (
            <p className="field-hint" id={fid('message-hint')}>{values.message.length}/3000</p>
          )}
        </div>

        <div className="honeypot" aria-hidden="true">
          <label htmlFor={fid('company')}>Company</label>
          <input id={fid('company')} name="company" tabIndex={-1} autoComplete="off" value={values.company} onChange={(e) => set('company', e.target.value)} />
        </div>

        <div className="field full">
          <label className="consent">
            <input
              type="checkbox"
              name="consent"
              required
              checked={values.consent}
              onChange={(e) => {
                set('consent', e.target.checked)
                setTouched((t) => ({ ...t, consent: true }))
              }}
              aria-invalid={!!err('consent')}
              aria-describedby={err('consent') ? fid('consent-err') : undefined}
            />
            <span>
              I agree that Sideby may use these details to reply to my message, as described in the{' '}
              <a href="/privacy/" target="_blank" rel="noopener">
                privacy policy
              </a>
              . We never add you to a mailing list.
            </span>
          </label>
        </div>

        <div className="form-footer full">
          {err('consent') ? (
            <strong className="consent-error" role="alert" id={fid('consent-err')}>Check the box above to send.</strong>
          ) : (
            <small>We usually reply within two working days.</small>
          )}
          <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
            {status === 'sending' ? (
              <>
                <span className="spinner" aria-hidden="true" /> Sending…
              </>
            ) : (
              'Send message'
            )}
          </button>
        </div>
      </div>
    </form>
  )
}
