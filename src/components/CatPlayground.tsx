'use client'

import { Icon } from './Icon'
import React, { useEffect, useRef, useState } from 'react'
import type { CatControls, CatVersion } from '../lib/catScene'

// Build dates follow the catScene revisions 9ffbfdd, 81e8bef and c40dca8.
const versions = [
  {
    id: 1, model: 'GPT-6', release: '2026-09-03', built: '2026-10-25',
    source: 'gpt-6-astra',
    change: 'Marmalade started out swaying from side to side. A pat made him bounce.',
  },
  {
    id: 2, model: 'GPT-6.2 Astra', release: '2026-11-17', built: '2026-11-18',
    source: 'gpt-6-2-astra-sol',
    change: 'He learned to lift his paws, walk in circles and blink. A pat made him stop and tilt his head.',
  },
  {
    id: 3, model: 'GPT-6.3 Astra High', release: '2026-12-11', built: '2026-12-13',
    source: 'gpt-6-3-astra',
    change: 'He got a striped tail and a smile. Pet him and he turns toward you, closes his eyes and leans into the hand.',
  },
] as const
const latest = versions[versions.length - 1]
const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' })

export function CatPlayground() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const controls = useRef<CatControls | null>(null)
  const [status, setStatus] = useState('Marmalade is waking up…')
  const [ready, setReady] = useState(false)
  const [paused, setPaused] = useState(true)
  const pausePreference = useRef<boolean | null>(null)
  const idleTimer = useRef<number | undefined>(undefined)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [version, setVersion] = useState<CatVersion>(latest.id)
  const selected = versions.find(entry => entry.id === version)!

  useEffect(() => {
    if (!canvas.current) return
    let cancelled = false
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pauseForMotion = () => {
      if (motion.matches) {
        pausePreference.current = true
        controls.current?.pause(true)
        setPaused(true)
      }
    }
    motion.addEventListener('change', pauseForMotion)
    setReady(false)
    setStatus('Waking up the cat…')
    import('../lib/catScene')
      .then(({ createCatScene }) => {
        if (cancelled || !canvas.current) return
        controls.current = createCatScene(canvas.current, () => {
          setReady(false)
          setStatus('The cat is taking a break. Refresh to try again.')
        }, version)
        const startPaused = pausePreference.current ?? motion.matches
        controls.current.pause(startPaused)
        setPaused(startPaused)
        setReady(true)
        setStatus('Marmalade, just hanging out.')
      })
      .catch(() => {
        if (!cancelled) {
          setReady(false)
          setStatus(
            'The 3D view couldn’t start on this device. The rest of the site works normally.',
          )
        }
      })
    return () => {
      cancelled = true
      window.clearTimeout(idleTimer.current)
      motion.removeEventListener('change', pauseForMotion)
      controls.current?.dispose()
      controls.current = null
    }
  }, [version])

  function pet() {
    if (!ready) return
    controls.current?.pet()
    setStatus('Purr. That’s the spot.')
    window.clearTimeout(idleTimer.current)
    idleTimer.current = window.setTimeout(() => {
      setStatus(current => current === 'Purr. That’s the spot.' ? 'Marmalade, just hanging out.' : current)
    }, version === 3 ? 3650 : 1600)
  }

  return (
    <aside className="cat-playground" aria-label="Interactive 3D orange cat">
      <p className="eyebrow">Resident orange cat</p>
      <canvas
        key={version}
        ref={canvas}
        className="cat-canvas"
        onClick={pet}
        role="img"
        aria-label="Marmalade, a three-dimensional orange tabby wandering around. Use the controls below to pet or pause the cat."
      />
      <p className="cat-status" role="status">
        {status}
      </p>
      <div className="cat-controls">
        <button type="button" disabled={!ready} onClick={pet}>Pet the cat</button>
        <button
          type="button"
          disabled={!ready}
          onClick={() => {
            pausePreference.current = !paused
            controls.current?.pause(!paused)
            setPaused(!paused)
          }}
        >
          {paused ? 'Let it walk' : 'Pause'}
        </button>
        <button type="button" disabled={!ready} onClick={() => controls.current?.turn()}>
          Turn <Icon name="rotate" />
        </button>
      </div>
      <div className="cat-note">
        <p>I try out the latest AI models manually. Marmalade is a little demo of what they can build in 3D.</p>
        <button
          type="button"
          className="cat-info"
          aria-expanded={historyOpen}
          aria-controls="cat-history"
          aria-label={`Marmalade version history, currently ${selected.model}`}
          onClick={() => {
            if (historyOpen) setVersion(latest.id)
            setHistoryOpen(!historyOpen)
          }}
        >
          (Currently {selected.model}) <Icon name={historyOpen ? 'close' : 'info'} size={16} />
        </button>
      </div>
      <div id="cat-history" hidden={!historyOpen}>
        <p>Try each version of Marmalade</p>
        <div className="cat-versions" role="group" aria-label="Marmalade versions">
          {versions.map(entry => (
            <button type="button" key={entry.id} aria-pressed={version === entry.id}
              onClick={() => setVersion(entry.id)}>
              <strong>v{entry.id}</strong> {entry.model}
            </button>
          ))}
        </div>
        <div aria-live="polite" aria-atomic="true">
          <p>{selected.change}</p>
          <p className="cat-dates">
            <span>Model released <a href={`https://deploymentsafety.openai.com/${selected.source}`} target="_blank" rel="noopener noreferrer">
              <time dateTime={selected.release}>{date.format(new Date(selected.release))}</time>
            </a></span>
            <span>Built <time dateTime={selected.built}>{date.format(new Date(selected.built))}</time></span>
          </p>
        </div>
      </div>
    </aside>
  )
}
