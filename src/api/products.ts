import { csrfHeaders } from "@/lib/api"

export type Product = {
  id: string
  name: string
  description: string | null
  categoryId: string | null
  priceBeforeDiscount: number | null
  price: number
  cost: number
  deliveryFee: number
  deliveryCost: number
  trackStock: boolean
  stockQuantity: number
  lowStockThreshold: number
  damagedQuantity: number
  lowStock: boolean
  allowOpenBeforePayment: boolean
  fragile: boolean
  packagingNote: string | null
  active: boolean
  createdAt: string
  updatedAt: string
}

export type PageResponse<T> = {
  items: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export type ProductQuery = {
  q?: string
  categoryId?: string
  active?: boolean
  page: number
  size: number
  sort: string
  dir: "asc" | "desc"
}

export async function fetchProducts(query: ProductQuery): Promise<PageResponse<Product>> {
  const params = new URLSearchParams()
  if (query.q) params.set("q", query.q)
  if (query.categoryId) params.set("categoryId", query.categoryId)
  if (query.active !== undefined) params.set("active", String(query.active))
  params.set("page", String(query.page))
  params.set("size", String(query.size))
  params.set("sort", query.sort)
  params.set("dir", query.dir)

  const res = await fetch(`/api/products?${params}`, { credentials: "include" })
  if (!res.ok) throw new Error(String(res.status))
  return res.json()
}

export async function deleteProduct(id: string): Promise<void> {
  const res = await fetch(`/api/products/${id}`, {
    method: "DELETE",
    credentials: "include",
    headers: await csrfHeaders(),
  })
  if (!res.ok) throw new Error(String(res.status))
}
