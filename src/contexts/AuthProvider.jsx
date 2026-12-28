import { useCallback, useEffect, useMemo, useState } from 'react'
import { clearStored, readStored, writeStored } from '@/utils/storage'
import {
  ANONYMOUS,
  initialSession,
  restoreSession,
  signIn,
  TOKEN_STORAGE_KEY,
} from '@/utils/session'
import { AuthContext } from './authContext'

/**
 * Guarda a sessão do usuário e a compartilha com o app. Com `authApi` nulo
 * (API não configurada), a conta fica desativada.
 *
 * @param {{ authApi: ReturnType<import('@/api/auth').createAuthApi> | null }} props
 */
export function AuthProvider({ authApi, children }) {
  const [session, setSession] = useState(() =>
    authApi ? initialSession(readStored(TOKEN_STORAGE_KEY)) : ANONYMOUS,
  )

  // Ao abrir o app com um token guardado, confirma na API que ele ainda vale.
  useEffect(() => {
    if (session.status !== 'loading') return undefined

    let cancelled = false
    restoreSession(authApi, session.token).then(({ session: next, shouldClearToken }) => {
      if (cancelled) return
      if (shouldClearToken) clearStored(TOKEN_STORAGE_KEY)
      setSession(next)
    })
    return () => {
      cancelled = true
    }
  }, [authApi, session.status, session.token])

  const signInWith = useCallback(
    async (mode, credentials) => {
      const next = await signIn(authApi, mode, credentials)
      writeStored(TOKEN_STORAGE_KEY, next.token)
      setSession(next)
    },
    [authApi],
  )

  const signOut = useCallback(() => {
    clearStored(TOKEN_STORAGE_KEY)
    setSession(ANONYMOUS)
  }, [])

  const value = useMemo(
    () => ({
      enabled: Boolean(authApi),
      status: session.status,
      user: session.user,
      token: session.token,
      signIn: signInWith,
      signOut,
    }),
    [authApi, session, signInWith, signOut],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}