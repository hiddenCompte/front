export type Category = { id: string; name: string }

export async function fetchCategories(): Promise<Category[]> {
  const res = await fetch("/api/categories", { credentials: "include" })
  if (!res.ok) throw new Error(String(res.status))
  return res.json()
}