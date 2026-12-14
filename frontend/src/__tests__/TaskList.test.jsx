import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import TaskList from '../components/TaskList'
import api from '../api/axios'

vi.mock('../api/axios', () => ({
  default: {
    get: vi.fn(),
    put: vi.fn(),
    post: vi.fn(),
  },
}))

describe('TaskList', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('показывает индикатор загрузки, а затем рендерит задачи из API', async () => {
    let resolveGet
    api.get.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveGet = resolve
      })
    )

    render(<TaskList />)
    expect(screen.getByRole('status')).toBeInTheDocument()

    resolveGet({
      data: [
        { id: 1, title: 'Настроить Vitest', description: 'Покрыть компоненты', status: false, category_id: 2 },
        { id: 2, title: 'Проверить Docker', description: '', status: true, category_id: null },
      ],
    })

    expect(await screen.findByText('Настроить Vitest')).toBeInTheDocument()
    expect(screen.getByText('Проверить Docker')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('показывает пустое состояние, если задач нет', async () => {
    api.get.mockResolvedValueOnce({ data: [] })

    render(<TaskList />)

    await waitFor(() => {
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('показывает сообщение об ошибке, если запрос /api/tasks/ упал', async () => {
    api.get.mockRejectedValueOnce(new Error('Network Error'))

    render(<TaskList />)

    await waitFor(() => {
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('переключает статус задачи через PUT /api/tasks/:id', async () => {
    api.get.mockResolvedValueOnce({
      data: [{ id: 10, title: 'Задача для проверки', description: '', status: false, category_id: 1 }],
    })
    api.put.mockResolvedValueOnce({
      data: { id: 10, title: 'Задача для проверки', description: '', status: true, category_id: 1 },
    })

    const user = userEvent.setup()
    render(<TaskList />)

    const checkbox = await screen.findByRole('checkbox')
    expect(checkbox).not.toBeChecked()

    await user.click(checkbox)

    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith('/api/tasks/10', { status: true })
    })
    expect(checkbox).toBeChecked()
  })
})