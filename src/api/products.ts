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
export type ProductInput = {
  name: string
  description: string | null
  categoryId: string | null
  priceBeforeDiscount: number | null
  price: number
  cost: number
  deliveryFee: number
  deliveryCost: number
  trackStock: boolean
  lowStockThreshold: number
  allowOpenBeforePayment: boolean
  fragile: boolean
  packagingNote: string | null
  active: boolean
}
export type CreateProductInput = ProductInput & { stockQuantity: number }

export class ApiError extends Error {
  status: number
  fieldErrors: Record<string, string>
  constructor(status: number, fieldErrors: Record<string, string> = {}, message?: string) {
    super(message ?? String(status))
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

async function toApiError(res: Response) {
  let body: { errors?: Record<string, string>; detail?: string } | null = null
  try {
    body = await res.json()
  } catch {
    /* corps vide */
  }
  return new ApiError(res.status, body?.errors ?? {}, body?.detail)
}

export async function fetchProduct(id: string): Promise<Product> {
  const res = await fetch(`/api/products/${id}`, { credentials: "include" })
  if (!res.ok) throw await toApiError(res)
  return res.json()
}

export async function createProduct(input: CreateProductInput): Promise<Product> {
  const res = await fetch("/api/products", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(await csrfHeaders()) },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw await toApiError(res)
  return res.json()
}

export async function updateProduct(id: string, input: ProductInput): Promise<Product> {
  const res = await fetch(`/api/products/${id}`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(await csrfHeaders()) },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw await toApiError(res)
  return res.json()
}

export async function restockProduct(
  id: string,
  input: { quantity: number; note?: string }
): Promise<Product> {
  const res = await fetch(`/api/products/${id}/stock/restock`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(await csrfHeaders()) },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw await toApiError(res)
  return res.json()
}
