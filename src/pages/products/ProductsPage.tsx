
// src/pages/products/ProductsPage.tsx
import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate } from "react-router"
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type SortingState,
} from "@tanstack/react-table"
import { Plus, Search } from "lucide-react"

import type { Product, ProductQuery } from "@/api/products"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useCategories, useDeleteProduct, useProducts } from "@/hooks/use-products"
import { useCompanies } from "@/hooks/use-my-company"
import { getColumns } from "./columns"
import { RestockDialog } from "./RestockDialog"

// ---- À adapter ----
const NEW_PRODUCT_PATH = "/products/new"
const editPath = (id: string) => `/products/${id}/edit`
// -------------------

const PAGE_SIZES = [10, 20, 50]

const selectClass =
  "h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

export default function ProductsPage() {
  // Adaptez si votre hook renvoie la boutique sous un autre nom (ex. activeCompany)
  const {activeCompany: company } = useCompanies()
  const currency = company?.currency ?? "TND"
  const navigate = useNavigate()

  // ---- Filtres, tri et pagination (gérés côté serveur) ----
  const [searchInput, setSearchInput] = useState("")
  const search = useDebounce(searchInput, 300)
  const [categoryId, setCategoryId] = useState("")
  const [status, setStatus] = useState<"all" | "true" | "false">("all")
  const [sorting, setSorting] = useState<SortingState>([{ id: "createdAt", desc: true }])
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(20)
  const [restockTarget, setRestockTarget] = useState<Product | null>(null)

  const query: ProductQuery = {
    q: search.trim() || undefined,
    categoryId: categoryId || undefined,
    active: status === "all" ? undefined : status === "true",
    page,
    size,
    sort: sorting[0]?.id ?? "createdAt",
    dir: sorting[0] ? (sorting[0].desc ? "desc" : "asc") : "desc",
  }

  const { data, isPending, isError, isFetching, refetch } = useProducts(company?.id, query)
  const { data: categories = [] } = useCategories()
  const removeProduct = useDeleteProduct(company?.id)

  // Après la suppression du dernier produit d'une page, on recule d'une page
  useEffect(() => {
    if (data && data.items.length === 0 && page > 0) setPage((p) => p - 1)
  }, [data, page])

  // Un changement de recherche revient à la première page
  useEffect(() => setPage(0), [search])

  const columns = useMemo(
    () =>
      getColumns({
        currency,
        categoryName: (id) => categories.find((c) => c.id === id)?.name,
        //onEdit: (p: Product) => window.location.assign(editPath(p.id)),
        onEdit: (p: Product) => navigate(editPath(p.id)),
        onRestock: (p: Product) => setRestockTarget(p),
        onDelete: (p: Product) => {
          if (window.confirm(`Supprimer « ${p.name} » ? Cette action est définitive.`)) {
            removeProduct.mutate(p.id)
          }
        },
      }),
    [currency, categories, removeProduct, navigate] 
  )

  const table = useReactTable({
    data: data?.items ?? [],
    columns,
    state: { sorting },
    manualSorting: true, // le tri est fait par le serveur
    onSortingChange: (updater) => {
      setSorting(updater)
      setPage(0)
    },
    getCoreRowModel: getCoreRowModel(),
  })

  const totalPages = data?.totalPages ?? 0
  const hasFilters = !!search.trim() || !!categoryId || status !== "all"

  return (
    <div className="space-y-4 p-4 md:p-6">
      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Produits</h1>
          <p className="text-sm text-muted-foreground">
            {data ? `${data.totalElements} produit(s)` : "Gérez le catalogue de votre boutique."}
          </p>
        </div>
        <a href={NEW_PRODUCT_PATH} className={buttonVariants()}>
          <Link to={NEW_PRODUCT_PATH} className={buttonVariants()}>
            <Plus className="mr-2 size-4" />
            Ajouter un produit
          </Link>
        </a>
      </div>

      {/* Barre de filtres */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Rechercher un produit…"
            className="pl-9"
          />
        </div>

        <select
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value)
            setPage(0)
          }}
          className={selectClass}
          aria-label="Catégorie"
        >
          <option value="">Toutes les catégories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as "all" | "true" | "false")
            setPage(0)
          }}
          className={selectClass}
          aria-label="Statut"
        >
          <option value="all">Tous les statuts</option>
          <option value="true">Actifs</option>
          <option value="false">Inactifs</option>
        </select>

        {hasFilters && (
          <Button
            variant="ghost"
            onClick={() => {
              setSearchInput("")
              setCategoryId("")
              setStatus("all")
              setPage(0)
            }}
          >
            Réinitialiser
          </Button>
        )}
      </div>

      {/* Erreur de chargement */}
      {isError && (
        <div className="flex items-center justify-between rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          Impossible de charger les produits.
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Réessayer
          </Button>
        </div>
      )}

      {/* Tableau */}
      <div className={`rounded-md border ${isFetching && !isPending ? "opacity-70" : ""}`}>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {isPending ? (
              Array.from({ length: 6 }).map((_, i) => (
                <TableRow key={i}>
                  {columns.map((_, j) => (
                    <TableCell key={j}>
                      <div className="h-4 w-full animate-pulse rounded bg-muted" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-32 text-center">
                  <p className="font-medium">
                    {hasFilters ? "Aucun produit ne correspond à votre recherche." : "Aucun produit pour le moment."}
                  </p>
                  {!hasFilters && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      Ajoutez votre premier produit pour commencer à vendre.
                    </p>
                  )}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          Lignes par page
          <select
            value={size}
            onChange={(e) => {
              setSize(Number(e.target.value))
              setPage(0)
            }}
            className={selectClass}
            aria-label="Lignes par page"
          >
            {PAGE_SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            Page {totalPages === 0 ? 0 : page + 1} sur {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => p - 1)}
            disabled={page === 0}
          >
            Précédent
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => p + 1)}
            disabled={page + 1 >= totalPages}
          >
            Suivant
          </Button>
        </div>
      </div>
      {restockTarget && (
  <RestockDialog
    key={restockTarget.id}
    product={restockTarget}
    companyId={company?.id}
    onClose={() => setRestockTarget(null)}
  />
)}
    </div>
  )
}
