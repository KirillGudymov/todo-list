import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import './LoginPage.css'

function LoginPage() {
  const [isRegister, setIsRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      let response

      if (isRegister) {
        response = await api.post('/api/auth/register', { email, password })
      } else {
        const formData = new URLSearchParams()
        formData.append('username', email)
        formData.append('password', password)

        response = await api.post('/api/auth/login', formData, {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        })
      }

      localStorage.setItem('access_token', response.data.access_token)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.response?.data?.detail || 'Ошибка авторизации. Проверьте данные.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <h1 className="auth-card__title">
          {isRegister ? 'Регистрация' : 'Добро пожаловать'}
        </h1>
        <p className="auth-card__subtitle">
          {isRegister
            ? 'Создайте аккаунт, чтобы вести свои задачи'
            : 'Войдите, чтобы открыть свои задачи'}
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          <label className="auth-form__label" htmlFor="email">Email</label>
          <input
            id="email"
            className="auth-form__input"
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label className="auth-form__label" htmlFor="password">Пароль</label>
          <input
            id="password"
            className="auth-form__input"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p className="auth-form__error">{error}</p>}

          <button type="submit" className="auth-form__submit" disabled={loading}>
            {loading ? 'Загрузка...' : isRegister ? 'Зарегистрироваться' : 'Войти'}
          </button>
        </form>

        <button
          type="button"
          className="auth-card__switch"
          onClick={() => {
            setIsRegister(!isRegister)
            setError('')
          }}
        >
          {isRegister ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться'}
        </button>
      </div>
    </main>
  )
}

export default LoginPage