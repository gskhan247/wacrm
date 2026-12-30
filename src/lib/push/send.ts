import * as webpush from 'web-push'
import { supabaseAdmin } from '@/lib/flows/admin-client'

/**
 * Web Push delivery to installed-app / browser subscribers.
 *
 * Needs three server env vars (generate once with
 * `npx web-push generate-vapid-keys`):
 *   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (mailto: or https: URL)
 * Without them every call here is a silent no-op, so the code is safe to
 * deploy before the keys exist.
 */

export interface PushPayload {
  title: string
  body: string
  /** In-app path opened when the notification is tapped. */
  url: string
  /** Same tag replaces an earlier notification instead of stacking. */
  tag?: string
  /** Keeps the notification on screen until dismissed. */
  urgent?: boolean
}

let configured: boolean | null = null

export function pushConfigured(): boolean {
  if (configured !== null) return configured
  const pub = process.env.VAPID_PUBLIC_KEY
  const priv = process.env.VAPID_PRIVATE_KEY
  const subject = process.env.VAPID_SUBJECT
  if (!pub || !priv || !subject) {
    configured = false
    return false
  }
  try {
    webpush.setVapidDetails(subject, pub, priv)
    configured = true
  } catch (err) {
    console.error('[push] invalid VAPID configuration:', err)
    configured = false
  }
  return configured
}

/**
 * Send to every subscription of the account, or only those of `userId`
 * when given. Never throws. Dead subscriptions (404/410) are deleted.
 */
export async function sendPush(
  accountId: string,
  payload: PushPayload,
  userId?: string | null,
): Promise<void> {
  if (!pushConfigured()) return
  try {
    const db = supabaseAdmin()
    let query = db
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth')
      .eq('account_id', accountId)
    if (userId) query = query.eq('user_id', userId)
    const { data, error } = await query
    if (error || !data || data.length === 0) return

    const body = JSON.stringify(payload)
    const dead: string[] = []
    await Promise.all(
      data.map(async (sub) => {
        try {
          await webpush.sendNotification(
            { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
            body,
            { TTL: 60 * 60 * 24, urgency: payload.urgent ? 'high' : 'normal' },
          )
        } catch (err) {
          const status = (err as { statusCode?: number }).statusCode
          if (status === 404 || status === 410) dead.push(sub.id)
          else console.warn('[push] send failed:', status ?? err)
        }
      }),
    )
    if (dead.length > 0) {
      await db.from('push_subscriptions').delete().in('id', dead)
    }
  } catch (err) {
    console.warn('[push] sendPush failed:', err)
  }
}
