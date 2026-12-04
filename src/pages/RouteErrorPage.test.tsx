import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { createMemoryRouter, type RouteObject, RouterProvider } from 'react-router'
import { routes } from '@/routes'
import { mockFetch } from '@/test/render'

afterEach(() => vi.restoreAllMocks())

function Broken(): never {
  throw new Error('表示用のデータが壊れています')
}

/** 本物の routes に、例外を投げる画面（/broken）を1つ足して組み立てる。 */
function renderWithBrokenPage() {
  const [root] = routes
  const [pages] = root.children!
  const brokenPage: RouteObject = { path: 'broken', element: <Broken /> }
  const withBroken: RouteObject[] = [
    {
      path: root.path,
      element: root.element,
      errorElement: root.errorElement,
      children: [{ errorElement: pages.errorElement, children: [...pages.children!, brokenPage] }],
    },
  ]
  const router = createMemoryRouter(withBroken, { initialEntries: ['/broken'] })
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

test('画面でエラーが起きても、上のメニューを残して、共通のエラー画面を出す', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {}) // React が出すエラーのログを黙らせる
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  mockFetch(() => undefined)
  renderWithBrokenPage()

  expect(await screen.findByRole('heading', { name: 'エラーが起きました' })).toBeInTheDocument()
  expect(screen.getByText('表示用のデータが壊れています')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '再読み込み' })).toBeInTheDocument()
  // 上のメニューは残る
  expect(screen.getByRole('link', { name: '売り建て候補' })).toBeInTheDocument()
  expect(screen.queryByText(/Unexpected Application Error/)).not.toBeInTheDocument()
})
