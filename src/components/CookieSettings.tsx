'use client'

import React, { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Icon } from './Icon'
import { measureClick } from '../lib/conversion'

const key = 'analytics-choice-v1'
const lifetime = 184 * 86400
type Choice = 'accept' | 'reject'

function readChoice(): Choice | null {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null')
    if (saved?.until > Date.now() && (saved.value === 'accept' || saved.value === 'reject')) return saved.value
  } catch { /* Optional storage may be blocked. */ }
  return null
}

function clearCookies() {
  for (const pair of document.cookie.split(';')) {
    const name = pair.trim().split('=')[0]
    if (!/^_ga(?:_[\w-]+)?$/.test(name)) continue
    for (const scope of ['', '; Domain=' + location.hostname, '; Domain=mngaafar.com']) {
      document.cookie = name + '=; Max-Age=0; Path=/' + scope
    }
  }
}

function analytics(id: string, enabled: boolean) {
  const browser = window as Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void }
  Reflect.set(window, 'ga-disable-' + id, !enabled)
  document.removeEventListener('click', measureClick, true)
  if (!enabled) {
    try { clearCookies() } catch { /* Browser blocks cookies. */ }
    return
  }
  document.addEventListener('click', measureClick, true)
  if (document.getElementById('site-ga4')) return
  browser.dataLayer ||= []
  browser.gtag = function () { browser.dataLayer!.push(arguments) }
  browser.gtag('js', new Date())
  browser.gtag('config', id, {
    allow_google_signals: false, allow_ad_personalization_signals: false,
    cookie_expires: lifetime, cookie_update: false,
    page_location: location.origin + location.pathname,
  })
  const tag = document.createElement('script')
  tag.id = 'site-ga4'
  tag.async = true
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id
  document.head.appendChild(tag)
}

export function CookieSettings({ id }: { id: string }) {
  const path = usePathname()
  const [choice, setChoice] = useState<Choice | null | undefined>()
  const [editing, setEditing] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLElement>(null)
  const valid = /^G-[A-Z0-9]+$/.test(id)
  useEffect(() => {
    if (!valid) return
    function changed(event: StorageEvent) { if (event.key === key || !event.key) sync() }
    function sync() {
      const current = readChoice()
      setChoice(current)
      analytics(id, current === 'accept')
    }
    sync()
    const timer = window.setInterval(sync, 3600000)
    window.addEventListener('storage', changed)
    window.addEventListener('pageshow', sync)
    return () => {
      clearInterval(timer)
      window.removeEventListener('storage', changed)
      window.removeEventListener('pageshow', sync)
      document.removeEventListener('click', measureClick, true)
    }
  }, [id, valid])
  useEffect(() => { if (editing) panel.current?.focus() }, [editing])
  if (!valid) return null
  const open = editing || (choice === null && path !== '/privacy')
  function choose(value: Choice) {
    try { localStorage.setItem(key, JSON.stringify({ value, until: Date.now() + lifetime * 1000 })) } catch { /* Current visit only. */ }
    analytics(id, value === 'accept')
    setChoice(value)
    setEditing(false)
    if (editing) trigger.current?.focus()
    if (value === 'reject' && document.getElementById('site-ga4')) location.reload()
  }
  function close() {
    if (!editing || !choice) return choose('reject')
    setEditing(false)
    trigger.current?.focus()
  }
  return (
    <>
      <button ref={trigger} className="privacy-link" aria-expanded={open} onClick={() => setEditing(true)}>Cookie settings</button>
      {open && <section className="cookie-panel" aria-labelledby="cookie-title" ref={panel} tabIndex={-1}
        onKeyDown={e => { if (e.key === 'Escape') close() }}>
        <h2 id="cookie-title">Analytics cookies</h2>
        <button className="cookie-close" aria-label="Close without changing your preferences" onClick={close}><Icon name="close" size={20} /></button>
        <p>With your permission, I use Google Analytics to measure page visits and clicks. The site works without it. <a href="/privacy#analytics" onClick={() => setEditing(false)}>Privacy details</a></p>
        {choice && <p>Analytics is currently {choice === 'accept' ? 'on' : 'off'}.</p>}
        <div>
          <button className="btn btn-secondary" onClick={() => choose('reject')}>Reject analytics</button>
          <button className="btn btn-secondary" onClick={() => choose('accept')}>Accept analytics</button>
        </div>
      </section>}
    </>
  )
}
