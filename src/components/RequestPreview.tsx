'use client'

import React, { useState } from 'react'
import { Icon } from './Icon'

const steps = [
  { icon: 'inbox', label: 'Request', status: 'New request', owner: 'Shared inbox',
    text: '“Can we move pickup #184 to Friday morning? The loading bay is closed on Thursday.”' },
  { icon: 'spark', label: 'AI draft', status: 'Needs review', owner: 'Dispatch team',
    text: '“We have a Friday slot at 10 am. Shall I hold it for pickup #184?”' },
  { icon: 'check', label: 'Review', status: 'Approved', owner: 'Dispatch lead',
    text: 'The dispatcher checks the slot and approves the reply. The original booking stays in place until the customer confirms.' },
] as const

export function RequestPreview({ interactive = false }: { interactive?: boolean }) {
  const [index, setIndex] = useState(interactive ? 0 : 1)
  const step = steps[index]
  return (
    <div className="request-preview">
      <div className="request-bar"><strong>Dispatch desk</strong><span>Example</span></div>
      <div className="request-stages">
        {steps.map(({ icon, label }, i) => {
          const content = <><Icon name={icon} size={17} />{label}</>
          return interactive ? (
            <button type="button" key={label} aria-pressed={i === index} onClick={() => setIndex(i)}>{content}</button>
          ) : <span key={label} data-current={i === index}>{content}</span>
        })}
      </div>
      <div aria-live={interactive ? 'polite' : undefined} aria-atomic="true">
        <div className="request-meta"><strong>Pickup #184</strong><span>{step.status}</span></div>
        <div key={index} className="request-body">{step.text}</div>
        <div className="request-owner">{step.owner}</div>
      </div>
    </div>
  )
}
