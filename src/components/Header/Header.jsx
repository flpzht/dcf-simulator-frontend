import AccountMenu from '@/components/AccountMenu/AccountMenu'
import ServerWakingNotice from '@/components/ServerWakingNotice/ServerWakingNotice'
import './Header.css'

function Logo() {
  return (
    <svg
      className="header__logo"
      width="28"
      height="28"
      viewBox="0 0 28 28"
      aria-hidden="true"
    >
      <rect x="2" y="16" width="5" height="10" rx="1.5" fill="#b3b0d6" />
      <rect x="10" y="10" width="5" height="16" rx="1.5" fill="#b3b0d6" />
      <rect x="18" y="2" width="5" height="24" rx="1.5" fill="#ff8a1f" />
    </svg>
  )
}

function Header({ companyName, illustrative = false, cloud }) {
  return (
    <header className="header">
      <div className="header__brand">
        <Logo />
        <h1 className="header__title">Simulador de Valuation (DCF)</h1>
      </div>
      <div className="header__company">
        <span>{companyName}</span>
        {illustrative && (
          <span className="header__badge">Dados ilustrativos</span>
        )}
        <AccountMenu cloud={cloud} />
      </div>
      <ServerWakingNotice variant="banner" />
    </header>
  )
}

export default Header