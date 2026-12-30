import { supabaseAdmin } from '@/lib/flows/admin-client'
import {
  buildNotificationContent,
  conversationHref,
  pickContactDisplayName,
  type NotifiableMessage,
} from '@/lib/notifications/browser-notify'
import { pushConfigured, sendPush } from './send'

async function contactName(contactId: string): Promise<string | null> {
  const { data } = await supabaseAdmin()
    .from('contacts')
    .select('name, wa_username, phone')
    .eq('id', contactId)
    .maybeSingle()
  return pickContactDisplayName(data)
}

/**
 * Phone alert for a customer message. Skipped when the AI agent owns
 * the thread (it answers by itself; the handoff alert covers the case
 * where it needs a human). Never throws.
 */
export async function pushInboundMessage(args: {
  accountId: string
  conversationId: string
  contactId: string
  message: NotifiableMessage
}): Promise<void> {
  if (!pushConfigured()) return
  try {
    const db = supabaseAdmin()
    const { data: conv } = await db
      .from('conversations')
      .select('assigned_agent_id, ai_autoreply_disabled')
      .eq('id', args.conversationId)
      .maybeSingle()
    if (!conv) return

    if (!conv.assigned_agent_id && !conv.ai_autoreply_disabled) {
      const { data: cfg } = await db
        .from('ai_configs')
        .select('is_active, auto_reply_enabled')
        .eq('account_id', args.accountId)
        .maybeSingle()
      if (cfg?.is_active && cfg.auto_reply_enabled) return // bot owns it
    }

    const { title, body } = buildNotificationContent(
      args.message,
      await contactName(args.contactId),
    )
    await sendPush(
      args.accountId,
      {
        title,
        body,
        url: conversationHref(args.conversationId),
        tag: `conv-${args.conversationId}`,
      },
      conv.assigned_agent_id,
    )
  } catch (err) {
    console.warn('[push] pushInboundMessage failed:', err)
  }
}

/** Urgent phone alert: the AI agent gave up and a human must reply. */
export async function pushHandoff(args: {
  accountId: string
  conversationId: string
  contactId: string
  assignedAgentId?: string | null
}): Promise<void> {
  if (!pushConfigured()) return
  try {
    const name = await contactName(args.contactId)
    await sendPush(
      args.accountId,
      {
        title: `Needs you: ${name ?? 'a customer'}`,
        body: 'The AI agent handed this chat to you. Please reply.',
        url: conversationHref(args.conversationId),
        tag: `conv-${args.conversationId}`,
        urgent: true,
      },
      args.assignedAgentId,
    )
  } catch (err) {
    console.warn('[push] pushHandoff failed:', err)
  }
}
