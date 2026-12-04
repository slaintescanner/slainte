import { createServerFn } from '@tanstack/react-start'
import { getRequestHeader, getRequestIP } from '@tanstack/react-start/server'
import { z } from 'zod'

const schema = z.object({
  topic: z.string().trim().min(1).max(60),
  productName: z.string().trim().max(120),
  brand: z.string().trim().max(120),
  message: z.string().trim().min(10).max(2000),
  email: z.string().trim().email().max(255),
})

// Light per-instance limit so the open form can't be hammered.
const hits = new Map<string, number[]>()
function limited(key: string) {
  const now = Date.now()
  const recent = (hits.get(key) ?? []).filter((t) => now - t < 10 * 60_000)
  recent.push(now)
  hits.set(key, recent)
  return recent.length > 5
}

/** Open contact form: anyone may send. Stores the message, then emails the owner. */
export const submitContact = createServerFn({ method: 'POST' })
  .inputValidator((d) => schema.parse(d))
  .handler(async ({ data }): Promise<{ ok: boolean; error?: string }> => {
    if (limited(getRequestIP({ xForwardedFor: true }) ?? 'unknown')) {
      return { ok: false, error: 'Too many messages. Try again in a few minutes.' }
    }
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')

    let userId: string | null = null
    const auth = getRequestHeader('authorization')
    if (auth?.startsWith('Bearer ')) {
      const { data: u } = await supabaseAdmin.auth.getUser(auth.slice(7))
      userId = u.user?.id ?? null
    }

    const { data: row, error } = await supabaseAdmin
      .from('contact_messages')
      .insert({
        topic: data.topic,
        product_name: data.productName || null,
        brand: data.brand || null,
        message: data.message,
        email: data.email,
        user_id: userId,
      })
      .select('id')
      .single()
    if (error || !row) {
      console.error('contact insert failed', error)
      return { ok: false, error: "That didn't send. Try again in a moment." }
    }

    try {
      const { sendTemplateEmail } = await import('@/lib/email-templates/send-email')
      await sendTemplateEmail('contact-notification', 'slaintescanner@gmail.com', {
        templateData: data,
        replyTo: data.email,
        idempotencyKey: `contact-notification-${row.id}`,
      })
    } catch (e) {
      // The message is stored either way; log and carry on.
      console.error('contact email failed', e)
    }
    return { ok: true }
  })
