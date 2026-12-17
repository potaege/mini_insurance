const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

async function throwRequestError(response: Response): Promise<never> {
  const responseBody = await response.text()
  let message = ''
  try {
    const parsed = JSON.parse(responseBody) as { error?: string; message?: string }
    message = parsed.error || parsed.message || ''
  } catch {
    message = responseBody
  }
  throw new Error(message || `คำขอไม่สำเร็จ (${response.status})`)
}

export async function apiGet<T>(
  path: string,
  options: { signal?: AbortSignal } = {},
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { Accept: 'application/json' },
    signal: options.signal,
  })

  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null
    throw new Error(body?.error || `คำขอไม่สำเร็จ (${response.status})`)
  }

  return response.json() as Promise<T>
}

export async function apiPost<T>(
  path: string,
  body: unknown,
  options: { signal?: AbortSignal } = {},
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    signal: options.signal,
  })

  if (!response.ok) {
    await throwRequestError(response)
  }

  return response.json() as Promise<T>
}

export async function apiPatch<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'PATCH',
    headers: { Accept: 'application/json' },
  })

  if (!response.ok) await throwRequestError(response)
  return response.json() as Promise<T>
}
