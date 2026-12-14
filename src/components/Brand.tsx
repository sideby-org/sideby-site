import { home, t } from '../i18n'
import type { MouseEvent } from 'react'
import { BRAND } from '../content'
import { LEGAL_PAGES } from '../legal/company'

export function Logo({ href = home, onClick }: { href?: string; onClick?: () => void }) {
  return (
    <a
      href={href}
      className="logo"
      aria-label={`${BRAND.name} · ${t('nav.home')}`}
      onClick={
        onClick
          ? (e) => {
              e.preventDefault()
              onClick()
            }
          : undefined
      }
    >
      <img src="/sideby-icon.svg" alt="" width={32} height={32} />
      {BRAND.name}
    </a>
  )
}

type FooterProps = {
  /** On the home page, scroll in place instead of navigating. */
  onTop?: () => void
  onContact?: (e: MouseEvent) => void
}

export function SiteFooter({ onTop, onContact }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Logo onClick={onTop} />
          <p>{BRAND.tagline}</p>
        </div>
        <nav aria-label={t('nav.site')}>
          <h2>Sideby</h2>
          <a href={home} onClick={onTop ? (e) => { e.preventDefault(); onTop() } : undefined}>
            {t('nav.home')}
          </a>
          <a href={`${home}#contact`} onClick={onContact}>
            {t('contact.label')}
          </a>
        </nav>
        <nav aria-label={t('nav.legal')}>
          <h2>{t('nav.legal')}</h2>
          {LEGAL_PAGES.map((p) => (
            <a key={p.href} hrefLang="en" href={p.href}>
              {t(`nav.${p.href.slice(1, -1)}`)}
            </a>
          ))}
        </nav>
      </div>
      <div className="container footer-bottom">
        <p>
          © {new Date().getFullYear()} {BRAND.name}. {t('nav.made')}
        </p>
      </div>
    </footer>
  )
}
