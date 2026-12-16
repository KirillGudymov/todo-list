import { useNavigate, useLocation } from 'react-router-dom'
import './Header.css'

function getEmailFromToken(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload.sub || ''
  } catch {
    return ''
  }
}

function Header() {
  const navigate = useNavigate()
  useLocation() // обновляет шапку при смене маршрута после входа/выхода

  const token = localStorage.getItem('access_token')
  const email = token ? getEmailFromToken(token) : ''

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    navigate('/login', { replace: true })
  }

  return (
    <header className="app-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span className="app-header__logo">ToDo List</span>

      {token && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {email && <span style={{ fontSize: '0.95rem', opacity: 0.9 }}>{email}</span>}
          <button
            type="button"
            onClick={handleLogout}
            style={{
              padding: '6px 14px',
              borderRadius: '8px',
              border: '1px solid currentColor',
              background: 'transparent',
              color: 'inherit',
              cursor: 'pointer',
              fontSize: '0.9rem',
            }}
          >
            Выйти
          </button>
        </div>
      )}
    </header>
  )
}

export default Header