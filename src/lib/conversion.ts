import { engineeringPath } from './positioning'

// Only send fixed event names and categories. A click is not a completed inquiry.
export function conversionEvent(href: string) {
  if (href.startsWith('https://wa.me/')) return { event: 'contact_click', method: 'whatsapp' }
  if (href.startsWith('mailto:')) return { event: 'contact_click', method: 'email' }
  if (href.startsWith('tel:')) return { event: 'contact_click', method: 'phone' }
  if (href === '#contact' || href === '/#contact') return { event: 'project_cta' }
  if (href === engineeringPath) return { event: 'offer_open' }
  if (href.startsWith('/case-studies/')) return { event: 'case_study_click' }
}

export function measureClick(e: MouseEvent) {
  if (!(e.target instanceof Element)) return
  const action = e.target.closest('a, .request-stages button, .contact-number summary')
  if (!action) return
  const hit = action.matches('a') ? conversionEvent(action.getAttribute('href') || '')
    : action.matches('button') ? { event: 'demo_step' }
    : action.closest('details[open]') ? undefined : { event: 'phone_reveal' }
  if (!hit) return
  const page = location.pathname === '/' ? 'home' : location.pathname === engineeringPath ? 'engineering' : 'other'
  const source = action.closest('nav') ? 'navigation' : action.closest('header') ? 'hero' : 'content'
  const analytics = window as Window & { gtag?: (type: 'event', name: string, params: Record<string, string>) => void }
  analytics.gtag?.('event', hit.event, { page_type: page, placement: source, ...(hit.method && { contact_method: hit.method }) })
}
