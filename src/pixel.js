// Meta (Facebook) Pixel helpers. The base code and the first PageView live in index.html.
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { ADMIN } from './admin/path'

const fbq = (...args) => { if (typeof window !== 'undefined' && typeof window.fbq === 'function') window.fbq(...args) }

// The site is a single-page app: index.html only reports the first page, so report each later page change.
export function PixelPageViews() {
  const { pathname } = useLocation()
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (pathname.startsWith(ADMIN)) return // don't count the admin panel
    fbq('track', 'PageView')
  }, [pathname])
  return null
}

// A confirmed payment for an order. Sent once per order, with the real amount and currency.
export function trackPurchase(order) {
  if (!order || !(order.total > 0)) return
  const key = `farmora-pixel-purchase-${order.reference}`
  try { if (localStorage.getItem(key)) return; localStorage.setItem(key, '1') } catch { /* private mode: send anyway */ }
  fbq('track', 'Purchase', {
    currency: order.currency || 'NGN',
    value: Number(order.total),
    content_type: 'product',
    contents: (order.items || []).map(it => ({ id: it.name, quantity: it.qty })),
    num_items: (order.items || []).reduce((n, it) => n + (it.qty || 0), 0),
  }, { eventID: `purchase-${order.reference}` })
}
