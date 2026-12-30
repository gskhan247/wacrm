import { NextResponse } from 'next/server'
import { getCurrentAccount, toErrorResponse } from '@/lib/auth/account'
import { supabaseAdmin } from '@/lib/flows/admin-client'
import { pushConfigured, sendPush } from '@/lib/push/send'

/** GET: is push set up on the server, and the public key to subscribe with. */
export async function GET() {
  try {
    await getCurrentAccount()
    const configured = pushConfigured()
    return NextResponse.json({
      configured,
      publicKey: configured ? process.env.VAPID_PUBLIC_KEY : null,
    })
  } catch (err) {
    return toErrorResponse(err)
  }
}

/** POST: save this device's subscription. Body: { subscription } or { test: true }. */
export async function POST(req: Request) {
  try {
    const { accountId, userId } = await getCurrentAccount()
    const body = await req.json().catch(() => null)

    if (body?.test === true) {
      await sendPush(
        accountId,
        { title: 'SolvIn CRM', body: 'Phone alerts are working.', url: '/inbox', tag: 'push-test' },
        userId,
      )
      return NextResponse.json({ ok: true })
    }

    const sub = body?.subscription
    if (
      typeof sub?.endpoint !== 'string' ||
      !sub.endpoint.startsWith('https://') ||
      typeof sub?.keys?.p256dh !== 'string' ||
      typeof sub?.keys?.auth !== 'string'
    ) {
      return NextResponse.json({ error: 'Invalid subscription' }, { status: 400 })
    }

    const { error } = await supabaseAdmin()
      .from('push_subscriptions')
      .upsert(
        {
          account_id: accountId,
          user_id: userId,
          endpoint: sub.endpoint,
          p256dh: sub.keys.p256dh,
          auth: sub.keys.auth,
          user_agent: req.headers.get('user-agent')?.slice(0, 300) ?? null,
        },
        { onConflict: 'endpoint' },
      )
    if (error) {
      console.error('[push/subscribe] save failed:', error)
      return NextResponse.json({ error: 'Could not save subscription' }, { status: 500 })
    }
    return NextResponse.json({ ok: true })
  } catch (err) {
    return toErrorResponse(err)
  }
}

/** DELETE: remove this device's subscription. Body: { endpoint }. */
export async function DELETE(req: Request) {
  try {
    const { userId } = await getCurrentAccount()
    const body = await req.json().catch(() => null)
    if (typeof body?.endpoint !== 'string') {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }
    await supabaseAdmin()
      .from('push_subscriptions')
      .delete()
      .eq('endpoint', body.endpoint)
      .eq('user_id', userId)
    return NextResponse.json({ ok: true })
  } catch (err) {
    return toErrorResponse(err)
  }
}
