import { createServerFn } from '@tanstack/react-start'
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware'

type WelcomeEmailResult = { status: 'sent' | 'skipped' | 'suppressed' | 'failed' }

/**
 * Sends the Sláinte welcome email exactly once per account. The profile row
 * carries a welcome_email_sent_at stamp, so repeat sign ins never resend.
 */
export const sendWelcomeEmail = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<WelcomeEmailResult> => {
    const { supabase, userId, claims } = context

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('welcome_email_sent_at, display_name')
      .eq('id', userId)
      .maybeSingle()

    if (error || !profile || profile.welcome_email_sent_at) {
      return { status: 'skipped' }
    }

    const email = typeof claims?.email === 'string' ? claims.email : null
    if (!email) return { status: 'skipped' }

    // The stamp is written with the server's own access: the person cannot set or clear it themselves.
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')

    // Stamp first so two tabs signing in at once cannot both send.
    const { error: stampError } = await supabaseAdmin
      .from('profiles')
      .update({ welcome_email_sent_at: new Date().toISOString() })
      .eq('id', userId)
      .is('welcome_email_sent_at', null)
      .select('id')
      .maybeSingle()

    if (stampError) return { status: 'skipped' }

    const { sendTemplateEmail } = await import('@/lib/email-templates/send-email')

    try {
      // The name is typed by the person, so only a plain name goes into the email: never a link or a message.
      const name = profile.display_name?.trim() ?? ''
      const plainName = /^[\p{L}][\p{L}\p{M}' -]{0,39}$/u.test(name) ? name : null
      const result = await sendTemplateEmail('welcome', email, {
        ...(plainName ? { templateData: { name: plainName } } : {}),
        idempotencyKey: `welcome-${userId}`,
      })
      return { status: result.sent ? 'sent' : 'suppressed' }
    } catch (sendError) {
      // Sending can fail while the sender domain is still verifying. Clear the
      // stamp so the welcome email goes out on a later sign in instead of
      // being lost for this account.
      console.error('welcome email failed', sendError)
      await supabaseAdmin
        .from('profiles')
        .update({ welcome_email_sent_at: null })
        .eq('id', userId)
      return { status: 'failed' }
    }
  })
