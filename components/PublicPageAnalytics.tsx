'use client'

import { useEffect, useLayoutEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { analyticsPage } from './public-analytics-policy.mjs'

type TrackingWindow = Window & Record<string, unknown> & { dataLayer?: unknown[] }
const settingsKey = 'site-analytics-choice-v1'
const measurementId = process.env.NEXT_PUBLIC_ENABLE_GOOGLE_ANALYTICS === 'true' ? 'G-J5LGPJQSCB' : undefined
const hosts = ["www.medhavy.com", "medhavy.com"]
const routes = {"/": "Medhavy", "/about": "About Medhavy", "/projects": "Medhavy projects", "/blog": "Medhavy blog", "/tools": "Medhavy tools"}
let lastPath: string | null = null
let installed = false

export default function PublicPageAnalytics() {
  const pathname = usePathname()
  const [choice, setChoice] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  const [showOptions, setShowOptions] = useState(false)
  useEffect(() => {
    try { setChoice(localStorage.getItem(settingsKey)) } catch {}
    setMounted(true)
  }, [])

  const id = measurementId ?? ''
  const validId = /^G-[A-Z0-9]+$/.test(id)
  const nav = mounted ? navigator as Navigator & { globalPrivacyControl?: boolean } : null
  const page = mounted && pathname && validId
    ? analyticsPage({ path: pathname, host: window.location.hostname, hosts, routes,
        query: window.location.search, fragment: window.location.hash,
        globalPrivacyControl: nav?.globalPrivacyControl === true, doNotTrack: nav?.doNotTrack === '1' })
    : null
  const active = choice === 'allow' ? page : null
  useLayoutEffect(() => {
    if (!validId) return
    const w = window as TrackingWindow
    w[`ga-disable-${id}`] = !active
    if (!active) lastPath = null
    return () => { w[`ga-disable-${id}`] = true }
  }, [id, validId, active?.page_location])

  useEffect(() => {
    if (!active || lastPath === active.page_location) return
    const payload = active
    const w = window as TrackingWindow
    w.dataLayer ||= []
    const enqueue = function (..._args: unknown[]) { w.dataLayer!.push(arguments) }
    const syncPage = { send_page_view: false, allow_google_signals: false,
      allow_ad_personalization_signals: false, ...payload }
    if (!installed) {
      enqueue('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied',
        ad_user_data: 'denied', ad_personalization: 'denied' })
      enqueue('js', new Date())
      enqueue('config', id, syncPage)
      const script = document.createElement('script')
      script.async = true
      script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`
      script.referrerPolicy = 'no-referrer'
      document.head.appendChild(script)
      installed = true
    } else {
      enqueue('config', id, syncPage)
    }
    enqueue('event', 'page_view', { ...payload, send_to: id })
    lastPath = payload.page_location
  }, [id, active])

  function save(next: 'allow' | 'decline') {
    if (next === 'decline') (window as TrackingWindow)[`ga-disable-${id}`] = true
    try { localStorage.setItem(settingsKey, next) } catch {}
    setChoice(next)
    setShowOptions(false)
  }

  if (!page) return null
  return <section aria-label="Optional analytics" className="mx-auto max-w-5xl px-4 py-3 text-xs">
    {(!choice || showOptions) ? <>
      <p>Optional Google Analytics helps us count visits. It is off until you allow it. <a className="underline" href="/privacy/cookies">Cookie details</a>.</p>
      <div className="mt-2 flex gap-3">
        <button type="button" className="rounded border px-3 py-1" onClick={() => save('allow')}>Allow analytics</button>
        <button type="button" className="rounded border px-3 py-1" onClick={() => save('decline')}>No thanks</button>
      </div>
    </> : <button type="button" className="underline" onClick={() => setShowOptions(true)}>Analytics preferences</button>}
  </section>
}
