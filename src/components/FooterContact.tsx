'use client'

import React, { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { ContactOptions } from './ContactOptions'
import { factoryMessage } from './WhatsAppLink'
import { engineeringPath } from '../lib/positioning'

export type ContactProps = { email?: string | null; title: string; prompt: string; message: string }

export function FooterContact({ email, title, prompt, message }: ContactProps) {
  const path = usePathname()?.replace(/\/$/, '') || '/'
  const factory = path === '/offers/ai-software-factory'
  const section = useRef<HTMLElement>(null)
  const [floating, setFloating] = useState(false)
  useEffect(() => {
    if (!section.current || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => setFloating(!entry.isIntersecting))
    observer.observe(section.current)
    return () => observer.disconnect()
  }, [path])
  if (!factory && path !== '/' && path !== engineeringPath) return null
  return (
    <section ref={section} data-floating={floating} className="section" id="contact" aria-labelledby="contact-title">
      <div className="section-head">
        <h2 id="contact-title">{factory ? 'Where does delivery get stuck?' : path === '/' ? 'What’s holding your team back?' : title}</h2>
        <p className="lead">{factory ? 'Tell me about your agency, your current tools and one workflow you want to improve.' : prompt}</p>
      </div>
      <ContactOptions email={email} message={factory ? factoryMessage : message} />
    </section>
  )
}
