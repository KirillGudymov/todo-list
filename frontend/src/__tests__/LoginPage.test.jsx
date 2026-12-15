import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import LoginPage from '../pages/LoginPage'
import api from '../api/axios'

vi.mock('../api/axios', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
    put: vi.fn(),
  },
}))

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<div>Home Page</div>} />
      </Routes>
    </MemoryRouter>
  )
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
  })

  it('отправляет форму входа, сохраняет access_token и переходит на /', async () => {
    api.post.mockResolvedValueOnce({ data: { access_token: 'jwt-login-123' } })
    const user = userEvent.setup()

    const { container } = renderLogin()
    const form = container.querySelector('form')

    await user.type(screen.getByPlaceholderText('name@example.com'), 'user@example.com')
    await user.type(screen.getByLabelText(/^Пароль$/i), 'secret123')
    await user.click(within(form).getByRole('button', { name: /Войти/i }))

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledTimes(1)
    })

    const [url, body] = api.post.mock.calls[0]
    expect(url).toBe('/api/auth/login')
    expect(body).toBeInstanceOf(URLSearchParams)
    expect(body.get('username')).toBe('user@example.com')
    expect(body.get('password')).toBe('secret123')
    expect(localStorage.getItem('access_token')).toBe('jwt-login-123')
    expect(await screen.findByText('Home Page')).toBeInTheDocument()
  })

  it('отправляет непустой короткий пароль при входе в API и при успехе переводит на /', async () => {
    api.post.mockResolvedValueOnce({ data: { access_token: 'jwt-short-pass-789' } })
    const user = userEvent.setup()

    const { container } = renderLogin()
    const form = container.querySelector('form')

    await user.type(screen.getByPlaceholderText('name@example.com'), 'existing@example.com')
    await user.type(screen.getByLabelText(/^Пароль$/i), '123')
    await user.click(within(form).getByRole('button', { name: /Войти/i }))

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledTimes(1)
    })

    const [url, body] = api.post.mock.calls[0]
    expect(url).toBe('/api/auth/login')
    expect(body).toBeInstanceOf(URLSearchParams)
    expect(body.get('username')).toBe('existing@example.com')
    expect(body.get('password')).toBe('123')
    expect(localStorage.getItem('access_token')).toBe('jwt-short-pass-789')
    expect(await screen.findByText('Home Page')).toBeInTheDocument()
  })

  it('переключается в режим регистрации, заполняет подтверждение пароля и отправляет /api/auth/register', async () => {
    api.post.mockResolvedValueOnce({ data: { access_token: 'jwt-reg-456' } })
    const user = userEvent.setup()

    const { container } = renderLogin()

    await user.click(screen.getByRole('button', { name: /Нет аккаунта\? Зарегистрироваться/i }))

    const form = container.querySelector('form')
    await user.type(screen.getByPlaceholderText('name@example.com'), 'new@example.com')
    await user.type(screen.getByLabelText(/^Пароль$/i), 'pass1234')
    await user.type(screen.getByLabelText(/Подтверждение пароля/i), 'pass1234')
    await user.click(within(form).getByRole('button', { name: /Зарегистрироваться/i }))

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/api/auth/register', {
        email: 'new@example.com',
        password: 'pass1234',
      })
    })

    expect(localStorage.getItem('access_token')).toBe('jwt-reg-456')
    expect(await screen.findByText('Home Page')).toBeInTheDocument()
  })

  it('показывает сообщение об ошибке при неуспешном запросе с валидным паролем', async () => {
    api.post.mockRejectedValueOnce({
      response: { data: { detail: 'Invalid credentials' } },
    })
    const user = userEvent.setup()

    const { container } = renderLogin()
    const form = container.querySelector('form')

    await user.type(screen.getByPlaceholderText('name@example.com'), 'bad@example.com')
    await user.type(screen.getByLabelText(/^Пароль$/i), 'wrong123')
    await user.click(within(form).getByRole('button', { name: /Войти/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid credentials')
    expect(api.post).toHaveBeenCalledTimes(1)
    expect(localStorage.getItem('access_token')).toBeNull()
  })

  it('показывает ошибку при несовпадающих паролях при регистрации без запроса к API', async () => {
    const user = userEvent.setup()

    const { container } = renderLogin()

    await user.click(screen.getByRole('button', { name: /Нет аккаунта\? Зарегистрироваться/i }))

    const form = container.querySelector('form')
    await user.type(screen.getByPlaceholderText('name@example.com'), 'new@example.com')
    await user.type(screen.getByLabelText(/^Пароль$/i), 'pass1234')
    await user.type(screen.getByLabelText(/Подтверждение пароля/i), 'different123')
    await user.click(within(form).getByRole('button', { name: /Зарегистрироваться/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/не совпадают/i)
    expect(api.post).not.toHaveBeenCalled()
    expect(localStorage.getItem('access_token')).toBeNull()
  })
})