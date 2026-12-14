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
      return 'Введите корректный email (например, name@example.com)'
    }
    if (password.length < 6) {
      return 'Пароль должен содержать минимум 6 символов'
    }
    if (isRegister) {
      if (!confirmPassword) {
        return 'Подтвердите пароль'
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
      let response

      if (isRegister) {
        response = await api.post('/api/auth/register', {
          email: trimmedEmail,
          password,
        })
      } else {
        const formData = new URLSearchParams()
        formData.append('username', trimmedEmail)
        formData.append('password', password)

        response = await api.post('/api/auth/login', formData, {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        })
      }

      if (!response.data?.access_token) {
        setError('Сервер не вернул токен авторизации')
        return
      }

      localStorage.setItem('access_token', response.data.access_token)
      navigate('/', { replace: true })
    } catch (err) {
      const detail = err.response?.data?.detail
      if (typeof detail === 'string') {
        setError(detail)
      } else if (err.response?.status === 401) {
        setError('Неверный email или пароль')
      } else if (err.response?.status === 400) {
        setError('Пользователь с таким email уже зарегистрирован')
      } else {
        setError('Не удалось выполнить запрос. Проверьте подключение к серверу.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSwitchMode = () => {
    setIsRegister((prev) => !prev)
    setError('')
    setConfirmPassword('')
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

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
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

          <button type="submit" className="auth-form__submit" disabled={loading}>
            {loading ? 'Загрузка...' : isRegister ? 'Зарегистрироваться' : 'Войти'}
          </button>
        </form>

        <button
          type="button"
          className="auth-card__switch"
          onClick={handleSwitchMode}
        >
          {isRegister ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться'}
        </button>
      </div>
    </main>
  )
}

export default LoginPage