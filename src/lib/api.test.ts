import { api, ApiError, NETWORK_ERROR_MESSAGE, shouldRetry, unwrap } from './api'

afterEach(() => vi.restoreAllMocks())

test('APIにつながらないときは、日本語の ApiError（status 0）にする', async () => {
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'))
  const error = await api.GET('/stats').then(unwrap, (e: unknown) => e)
  expect(error).toBeInstanceOf(ApiError)
  expect(error).toMatchObject({ status: 0, message: NETWORK_ERROR_MESSAGE })
})

test('取り消した読み込み（AbortError）は、そのまま投げる', async () => {
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new DOMException('aborted', 'AbortError'))
  const error = await api.GET('/stats').then(unwrap, (e: unknown) => e)
  expect(error).toBeInstanceOf(DOMException)
  expect(error).toMatchObject({ name: 'AbortError' })
})

test('やり直すのは、つながらない・5xx の1回目だけ', () => {
  expect(shouldRetry(0, new ApiError(0, ''))).toBe(true)
  expect(shouldRetry(0, new ApiError(503, ''))).toBe(true)
  expect(shouldRetry(1, new ApiError(503, ''))).toBe(false)
  expect(shouldRetry(0, new ApiError(404, ''))).toBe(false)
  expect(shouldRetry(0, new ApiError(422, ''))).toBe(false)
  expect(shouldRetry(0, new Error('想定外'))).toBe(true)
})
