import React from 'react'
import { CookieSettings } from './CookieSettings'
import { FooterContact, type ContactProps } from './FooterContact'
import { Icon, type IconName } from './Icon'

type Social = { label: string; url: string }

const socialIcon: Record<string, IconName> = {
  GitHub: 'github',
  LinkedIn: 'linkedin',
  Email: 'mail',
}

export function Footer({ name, socials = [], vat, ateco, analyticsId, ...contact }: ContactProps & {
  analyticsId?: string | null; name: string; socials?: Social[]; vat?: string | null; ateco?: string | null
}) {
  const year = new Date().getFullYear()
  return (
    <footer className="site-footer">
      <FooterContact {...contact} />
      <div className="inner">
        <div className="footer-identity">
          <strong>© {year} {name}</strong>
          {vat && <span lang="it">Partita IVA {vat}</span>}
          <span lang="it">Consulenza informatica{ateco && ' · ATECO ' + ateco}</span>
          <div className="footer-privacy">
            <a className="privacy-link" href="/privacy">Privacy &amp; cookies</a>
            {analyticsId && <CookieSettings id={analyticsId} />}
          </div>
        </div>
        {socials.length > 0 && (
          <ul className="footer-socials" aria-label="Social links">
            {socials.filter(s => s.label !== 'Email' || !contact.email).map((s) => (
              <li key={s.label}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="me noopener noreferrer"
                  aria-label={s.label}
                  title={s.label}
                >
                  {socialIcon[s.label] ? (
                    <Icon name={socialIcon[s.label]} size={18} />
                  ) : (
                    <span className="nav-glyph">{s.label === 'X' ? 'X' : s.label}</span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </footer>
  )
}
