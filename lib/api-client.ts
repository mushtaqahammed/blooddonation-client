import { apiUrl } from "@/lib/api"

/** Browser-side fetch against the Express API with cookies enabled. */
export function apiFetch(path: string, init: RequestInit = {}) {
  return fetch(apiUrl(path), {
    ...init,
    credentials: "include",
  })
}
