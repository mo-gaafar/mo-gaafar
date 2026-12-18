import React from 'react'
import type { Metadata } from 'next'
import { inter, sora } from '../../lib/fonts'
import { business } from '../../lib/business'

import './globals.css'
import { Nav } from '../../components/Nav'
import { Footer } from '../../components/Footer'
import { getPayloadClient } from '../../lib/payload'
import { pageMetadata, siteUrl } from '../../lib/seo'
import { offerContent, positioning } from '../../lib/positioning'


// Avoid a flash of the wrong theme before hydration.
const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t){document.documentElement.setAttribute('data-theme',t);}}catch(e){}})();`

export async function generateMetadata(): Promise<Metadata> {
  const payload = await getPayloadClient()
  const s = await payload.findGlobal({ slug: 'site-settings' }).catch(() => null)
  const { title, description } = positioning(s)
  const url = siteUrl()
  return {
    ...pageMetadata(title, description, '/'),
    metadataBase: new URL(url),
    title: { default: title, template: `%s · ${s?.firstName ?? 'Mohamed'} ${s?.lastName ?? 'Gaafar'}` },
    description,

  }
}

export default async function FrontendLayout({ children }: { children: React.ReactNode }) {
  const payload = await getPayloadClient()
  const s = await payload.findGlobal({ slug: 'site-settings' }).catch(() => null)

  const name = `${s?.firstName ?? 'Mohamed'} ${s?.lastName ?? 'Gaafar'}`
  const { role } = positioning(s)
  const socials = (s?.socials ?? []).map((x) => ({ label: x.label, url: x.url }))
  const offer = offerContent(await payload.findGlobal({ slug: 'home', depth: 0 }))

  return (
    <html lang="en" className={`${inter.variable} ${sora.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <div className="app-shell" id="top">
          <Nav
            name={name}
            role={role}
            bookingUrl={s?.bookingUrl}
            email={s?.email}
            socials={socials}
          />
          <main className="main" id="main-content" tabIndex={-1}>{children}</main>
        </div>
        <Footer analyticsId={s?.analyticsId} name={s?.registeredName || business.registeredName} socials={socials} vat={s?.partitaIva || business.partitaIva} ateco={s?.ateco || business.ateco}
          email={s?.email} title={offer.pilotContact} prompt={offer.pilotPrompt} message={offer.pilotMessage} />
      </body>
    </html>
  )
}
