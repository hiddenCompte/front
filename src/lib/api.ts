export function getCookie(name: string): string | null {
  const row = document.cookie.split("; ").find((r) => r.startsWith(name + "="))
  return row ? decodeURIComponent(row.slice(name.length + 1)) : null
}

export async function csrfHeaders(): Promise<Record<string, string>> {
  let token = getCookie("XSRF-TOKEN")
  if (!token) {
    await fetch("/api/auth/csrf", { credentials: "include" })
    token = getCookie("XSRF-TOKEN")
  }
  return token ? { "X-XSRF-TOKEN": token } : {}
}