export async function adminFetch<T = unknown>(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<{ ok: boolean; status: number; data: T | null; errorMessage?: string }> {
  const res = await fetch(input, init);
  if (res.status === 401 && typeof window !== 'undefined') {
    window.location.assign('/admin/login');
    return { ok: false, status: 401, data: null, errorMessage: 'Session expired. Redirecting to login...' };
  }

  let data: T | null = null;
  try {
    data = (await res.json()) as T;
  } catch {
    data = null;
  }

  const msg =
    data && typeof data === 'object' && 'message' in data
      ? String((data as { message?: string }).message || '')
      : undefined;

  return {
    ok: res.ok,
    status: res.status,
    data,
    errorMessage: !res.ok ? msg || `Request failed (${res.status})` : undefined,
  };
}
