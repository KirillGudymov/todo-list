import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import api from '../api/axios'
import TasksPage from '../pages/TasksPage'

vi.mock('../api/axios', () => ({
  default: { get: vi.fn(), delete: vi.fn() },
}))

it('preserves tasks and removes the deleted category from active filters', async () => {
  const category = { id: 7, name: 'Учёба' }
  const task = { id: 10, title: 'Конспект', status: false, category_id: category.id }
  let deleted = false
  api.get.mockImplementation(async (path) => ({
    data: path === '/api/categories/' ? [category] : [{ ...task, category_id: deleted ? null : category.id }],
  }))
  api.delete.mockImplementation(async () => { deleted = true })
  const user = userEvent.setup()
  render(<TasksPage />)

  await screen.findByText('Конспект')
  await user.click(await screen.findByRole('checkbox', { name: category.name }))
  await waitFor(() => expect(api.get.mock.lastCall[1].params.getAll('category_id')).toEqual(['7']))
  await user.click(screen.getByRole('button', { name: 'Управление категориями' }))
  const requestDeletion = () => user.click(screen.getByRole('button', { name: 'Удалить категорию Учёба' }))

  await requestDeletion()
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Отмена' }))
  expect(api.delete).not.toHaveBeenCalled()

  await requestDeletion()
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Удалить' }))
  await waitFor(() => {
    expect(api.delete).toHaveBeenCalledExactlyOnceWith('/api/categories/7')
    expect(api.get.mock.lastCall[1].params.getAll('category_id')).toEqual([])
    expect(screen.queryByRole('checkbox', { name: category.name })).not.toBeInTheDocument()
    expect(screen.getByText('Конспект')).toBeInTheDocument()
  })
})
