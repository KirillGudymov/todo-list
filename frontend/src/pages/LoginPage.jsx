import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import './LoginPage.css'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function LoginPage() {
  const [isRegister, setIsRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const validateForm = () => {
    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      return 'Введите email'
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      return 'Введите корректный email'
    }
    if (!password) {
      return 'Введите пароль'
    }
    if (isRegister) {
      if (password.length < 6) {
        return 'Пароль должен содержать минимум 6 символов'
      }
      if (password !== confirmPassword) {
        return 'Пароли не совпадают'
      }
    }
    return ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    setLoading(true)
    try {
      const trimmedEmail = email.trim()
      if (isRegister) {
        const res = await api.post('/api/auth/register', {
          email: trimmedEmail,
          password,
        })
        if (res.data?.access_token) {
          localStorage.setItem('access_token', res.data.access_token)
        }
      } else {
        const params = new URLSearchParams()
        params.append('username', trimmedEmail)
        params.append('password', password)
        const res = await api.post('/api/auth/login', params)
        if (res.data?.access_token) {
          localStorage.setItem('access_token', res.data.access_token)
        }
      }
      navigate('/')
    } catch (err) {
      const detail = err.response?.data?.detail
      if (typeof detail === 'string') {
        setError(detail)
      } else if (Array.isArray(detail) && detail[0]?.msg) {
        setError(detail[0].msg)
      } else {
        setError(isRegister ? 'Ошибка регистрации' : 'Неверный email или пароль')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSwitchMode = () => {
    setIsRegister((prev) => !prev)
    setConfirmPassword('')
    setError('')
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <h1 className="auth-card__title">
          {isRegister ? 'Создать аккаунт' : 'Добро пожаловать'}
        </h1>
        <p className="auth-card__subtitle">
          {isRegister
            ? 'Зарегистрируйтесь, чтобы управлять задачами'
            : 'Войдите, чтобы открыть свои задачи'}
        </p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <label className="auth-form__label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            className="auth-form__input"
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label className="auth-form__label" htmlFor="password">
            Пароль
          </label>
          <input
            id="password"
            className="auth-form__input"
            type="password"
            placeholder="Минимум 6 символов"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {isRegister && (
            <>
              <label className="auth-form__label" htmlFor="confirmPassword">
                Подтверждение пароля
              </label>
              <input
                id="confirmPassword"
                className="auth-form__input"
                type="password"
                placeholder="Повторите пароль"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </>
          )}

          {error && (
            <p className="auth-form__error" role="alert">
              {error}
            </p>
          )}

          <button
            className="auth-form__submit"
            type="submit"
            disabled={loading}
          >
            {loading
              ? 'Подождите...'
              : isRegister
                ? 'Зарегистрироваться'
                : 'Войти'}
          </button>
        </form>

        <button
          type="button"
          className="auth-card__switch"
          onClick={handleSwitchMode}
        >
          {isRegister
            ? 'Уже есть аккаунт? Войти'
            : 'Нет аккаунта? Зарегистрироваться'}
        </button>
      </div>
    </main>
  )
}

export default LoginPage
