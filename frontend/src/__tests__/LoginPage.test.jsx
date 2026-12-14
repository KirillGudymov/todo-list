import { render, screen, waitFor } from '@testing-library/react'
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

    renderLogin()

    await user.type(screen.getByPlaceholderText('name@example.com'), 'user@example.com')
    await user.type(screen.getByPlaceholderText(/•/), 'secret123')
    await user.click(screen.getByRole('button', { name: /войти/i }))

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

  it('переключается в режим регистрации и отправляет /api/auth/register', async () => {
    api.post.mockResolvedValueOnce({ data: { access_token: 'jwt-reg-456' } })
    const user = userEvent.setup()

    renderLogin()

    await user.click(screen.getByRole('button', { name: /зарегистрироваться/i }))
    await user.type(screen.getByPlaceholderText('name@example.com'), 'new@example.com')
    await user.type(screen.getByPlaceholderText(/•/), 'pass1234')

    const submitButtons = screen.getAllByRole('button', { name: /зарегистрироваться/i })
    await user.click(submitButtons[submitButtons.length - 1])

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/api/auth/register', {
        email: 'new@example.com',
        password: 'pass1234',
      })
    })

    expect(localStorage.getItem('access_token')).toBe('jwt-reg-456')
    expect(await screen.findByText('Home Page')).toBeInTheDocument()
  })

  it('показывает сообщение об ошибке при неуспешном запросе', async () => {
    api.post.mockRejectedValueOnce({
      response: { data: { detail: 'Invalid credentials' } },
    })
    const user = userEvent.setup()

    renderLogin()

    await user.type(screen.getByPlaceholderText('name@example.com'), 'bad@example.com')
    await user.type(screen.getByPlaceholderText(/•/), 'wrong')
    await user.click(screen.getByRole('button', { name: /войти/i }))

    expect(await screen.findByText('Invalid credentials')).toBeInTheDocument()
    expect(localStorage.getItem('access_token')).toBeNull()
  })
})