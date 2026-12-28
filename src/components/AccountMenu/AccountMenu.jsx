import { useState } from 'react'
import AuthDialog from '@/components/AuthDialog/AuthDialog'
import { useAuth } from '@/hooks/useAuth'
import './AccountMenu.css'

/**
 * Controle de conta do cabeçalho: botão "Entrar" (abre a janela de login) ou,
 * logado, o e-mail e o botão "Sair". Some se a API não estiver configurada.
 */
function AccountMenu() {
  const { enabled, status, user, signIn, signOut } = useAuth()
  const [dialogOpen, setDialogOpen] = useState(false)

  // Enquanto confirma o token guardado, não mostra nada para não piscar "Entrar".
  if (!enabled || status === 'loading') return null

  if (status === 'authenticated') {
    return (
      <div className="account-menu">
        <span className="account-menu__email" title={user.email}>
          {user.email}
        </span>
        <button type="button" className="account-menu__button" onClick={signOut}>
          Sair
        </button>
      </div>
    )
  }

  return (
    <div className="account-menu">
      <button
        type="button"
        className="account-menu__button"
        onClick={() => setDialogOpen(true)}
      >
        Entrar
      </button>
      {dialogOpen && <AuthDialog onSubmit={signIn} onClose={() => setDialogOpen(false)} />}
    </div>
  )
}

export default AccountMenu