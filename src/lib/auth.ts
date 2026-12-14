function getCookie(name: string) {
  return document.cookie
    .split("; ")
    .find((row) => row.startsWith(name + "="))
    ?.split("=")[1]
}
async function csrfToken() {
  await fetch("/api/auth/csrf", { credentials: "include" })
  return decodeURIComponent(getCookie("XSRF-TOKEN") ?? "")
}
export async function login(email: string, password: string) {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-XSRF-TOKEN": await csrfToken(),
    },
    body: JSON.stringify({ email, password }),
  })
  if (res.status === 401) throw new Error("Email ou mot de passe incorrect")
  if (!res.ok) throw new Error("Erreur serveur, réessaie plus tard")
  return res.json()
}
export async function register(email: string, password: string) {
  const res = await fetch("/api/auth/register", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-XSRF-TOKEN": await csrfToken(),
    },
    body: JSON.stringify({ email, password }),
  })
  if (res.status === 400) throw new Error("Email invalide ou mot de passe trop court (12 caractères minimum)")
  if (!res.ok) throw new Error("Erreur serveur, réessaie plus tard")
}
export async function getMe(): Promise<{ email: string } | null> {
  const res = await fetch("/api/auth/me", { credentials: "include" })
  if (res.status === 401) return null
  if (!res.ok) throw new Error("Erreur serveur")
  return res.json()
}