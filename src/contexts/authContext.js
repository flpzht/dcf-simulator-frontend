import { createContext } from 'react'

/** Valor padrão: conta desativada, ninguém logado. */
export const AuthContext = createContext({
  enabled: false,
  status: 'anonymous',
  user: null,
  token: null,
  signIn: async () => {},
  signOut: () => {},
})