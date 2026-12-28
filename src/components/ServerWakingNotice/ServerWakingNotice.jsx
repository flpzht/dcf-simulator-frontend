import { useServerWaking } from '@/hooks/useServerWaking'
import './ServerWakingNotice.css'

/**
 * Aviso de que o servidor está acordando. No plano grátis de hospedagem a API
 * dorme quando fica parada, e a primeira chamada pode levar cerca de 1 minuto.
 * Só aparece quando uma chamada passa de 4 segundos sem resposta.
 *
 * @param {{ variant?: 'inline' | 'banner' }} props `banner` ocupa a largura
 *   toda (usado no cabeçalho); `inline` fica dentro de uma janela.
 */
function ServerWakingNotice({ variant = 'inline' }) {
  const waking = useServerWaking()
  if (!waking) return null

  return (
    <p className={`server-waking server-waking--${variant}`} role="status">
      Acordando o servidor, isso pode levar até 1 minuto. Só acontece na primeira vez
      depois de um tempo parado.
    </p>
  )
}

export default ServerWakingNotice