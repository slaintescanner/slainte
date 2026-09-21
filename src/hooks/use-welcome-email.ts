import { useEffect, useRef } from 'react'
import { useServerFn } from '@tanstack/react-start'
import { sendWelcomeEmail } from '@/utils/welcome-email.functions'
import { useSession } from '@/hooks/use-session'

/**
 * Fires the one off welcome email once a session exists. The server function is
 * idempotent per account, so this is safe to call on every sign in.
 */
export function useWelcomeEmail() {
  const { user, loading } = useSession()
  const send = useServerFn(sendWelcomeEmail)
  const tried = useRef<string | null>(null)

  useEffect(() => {
    if (loading || !user || tried.current === user.id) return
    tried.current = user.id
    void send({ data: undefined }).catch(() => undefined)
  }, [loading, user, send])
}
