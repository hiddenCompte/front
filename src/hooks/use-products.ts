import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { fetchCategories } from "@/api/categories"
import { deleteProduct, fetchProducts, type ProductQuery } from "@/api/products"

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
