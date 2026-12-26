import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from './client'

describe('apiClient request timeout', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    fetchMock.mockReset()
  })

  it('aborts a stalled request and reports a retryable timeout', async () => {
    fetchMock.mockImplementation(
      (_input, init) =>
        new Promise<Response>((_resolve, reject) => {
          const signal = init?.signal
          if (signal?.aborted) reject(signal.reason)
          else signal?.addEventListener('abort', () => reject(signal.reason), { once: true })
        }),
    )
    const request = apiClient.get('/slow', { timeoutMs: 25 })
    const assertion = expect(request).rejects.toMatchObject({
      code: 'REQUEST_TIMEOUT',
      status: 408,
    })

    await vi.advanceTimersByTimeAsync(25)

    await assertion
    expect(fetchMock).toHaveBeenCalledOnce()
  })

  it('preserves caller cancellation instead of reporting a timeout', async () => {
    fetchMock.mockImplementation(
      (_input, init) =>
        new Promise<Response>((_resolve, reject) => {
          const signal = init?.signal
          if (signal?.aborted) reject(signal.reason)
          else signal?.addEventListener('abort', () => reject(signal.reason), { once: true })
        }),
    )
    const caller = new AbortController()
    const request = apiClient.get('/cancelled', { signal: caller.signal, timeoutMs: 100 })
    const reason = new DOMException('Cancelled by caller', 'AbortError')
    const assertion = expect(request).rejects.toBe(reason)
    caller.abort(reason)

    await assertion
    expect(fetchMock).toHaveBeenCalledOnce()
  })
})
