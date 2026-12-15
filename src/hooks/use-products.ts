import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { fetchCategories } from "@/api/categories"
import {
  createProduct, deleteProduct, fetchProduct, fetchProducts, updateProduct,restockProduct,
  type CreateProductInput, type ProductInput, type ProductQuery,
} from "@/api/products"

// L'id de la boutique fait partie de la clé : après un changement de boutique,
// jamais de produits de l'ancienne boutique en cache.
export function useProducts(companyId: string | undefined, query: ProductQuery) {
  return useQuery({
    queryKey: ["products", companyId, query],
    queryFn: () => fetchProducts(query),
    enabled: !!companyId,
    placeholderData: keepPreviousData, // garde l'ancienne page affichée pendant le chargement
  })
}

export function useDeleteProduct(companyId: string | undefined) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteProduct,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["products", companyId] }),
  })
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
    staleTime: 10 * 60 * 1000, // la liste ne change presque jamais
  })
}
export function useProduct(id: string | undefined) {
  return useQuery({
    queryKey: ["product", id],
    queryFn: () => fetchProduct(id!),
    enabled: !!id,
  })
}

export function useCreateProduct(companyId: string | undefined) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateProductInput) => createProduct(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products", companyId] }),
  })
}

export function useUpdateProduct(companyId: string | undefined, id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: ProductInput) => updateProduct(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products", companyId] })
      queryClient.invalidateQueries({ queryKey: ["product", id] })
    },
  })
}

export function useRestockProduct(companyId: string | undefined) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, quantity, note }: { id: string; quantity: number; note?: string }) =>
      restockProduct(id, { quantity, note }),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["products", companyId] })
      queryClient.invalidateQueries({ queryKey: ["product", vars.id] })
    },
  })
}