import { useContext } from 'react'
import { AuthContext } from '@/contexts/authContext'

/**
 * Sessão do usuário: `enabled`, `status` ("loading", "anonymous" ou
 * "authenticated"), `user`, `token`, `signIn(mode, { email, password })` e `signOut()`.
 */
export function useAuth() {
  return useContext(AuthContext)
}