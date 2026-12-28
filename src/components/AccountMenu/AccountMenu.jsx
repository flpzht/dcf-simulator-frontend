import { useState } from 'react'
import AnalysesDialog from '@/components/AnalysesDialog/AnalysesDialog'
import AuthDialog from '@/components/AuthDialog/AuthDialog'
import { useAuth } from '@/hooks/useAuth'
import { useServerWaking } from '@/hooks/useServerWaking'
import './AccountMenu.css'

/**
 * Controle de conta do cabeçalho: botão "Entrar" (abre a janela de login) ou,
 * logado, "Minhas análises", o e-mail e "Sair". Some se a API não estiver
 * configurada.
 *
 * @param {ReturnType<import('@/hooks/useCloudWorkspaces').useCloudWorkspaces>} cloud
 */
function AccountMenu({ cloud }) {
  const { enabled, status, user, signIn, signOut } = useAuth()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [analysesOpen, setAnalysesOpen] = useState(false)
  const waking = useServerWaking()

  if (!enabled) return null

  // Enquanto confirma o token guardado, não mostra "Entrar" para não piscar. Só
  // se a API demorar (servidor acordando) é que avisa que está conferindo.
  if (status === 'loading') {
    return waking ? (
      <span className="account-menu__checking">Conferindo a sessão…</span>
    ) : null
  }

  if (status === 'authenticated') {
    return (
      <div className="account-menu">
        <button
          type="button"
          className="account-menu__button"
          onClick={() => setAnalysesOpen(true)}
        >
          Minhas análises
        </button>
        <span className="account-menu__email" title={user.email}>
          {user.email}
        </span>
        <button type="button" className="account-menu__button" onClick={signOut}>
          Sair
        </button>
        {analysesOpen && (
          <AnalysesDialog
            cloud={cloud}
            onClose={() => setAnalysesOpen(false)}
            onUnauthorized={() => {
              setAnalysesOpen(false)
              signOut()
            }}
          />
        )}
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