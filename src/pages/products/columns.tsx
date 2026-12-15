// src/pages/products/columns.tsx
import type { ReactNode } from "react"
import { type Column, type ColumnDef } from "@tanstack/react-table"
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  MoreHorizontal,
  Pencil,
  Trash2,
  PackagePlus,
} from "lucide-react"

import type { Product } from "@/api/products"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type ColumnOptions = {
  currency: string
  categoryName: (id: string | null) => string | undefined
  onEdit: (product: Product) => void
  onRestock: (product: Product) => void 
  onDelete: (product: Product) => void
}

function SortableHeader({
  column,
  children,
}: {
  column: Column<Product, unknown>
  children: ReactNode
}) {
  const sorted = column.getIsSorted()
  return (
    <Button
      variant="ghost"
      size="sm"
      className="-ml-3 h-8"
      onClick={() => column.toggleSorting(sorted === "asc")}
    >
      {children}
      {sorted === "asc" ? (
        <ArrowUp className="ml-2 size-4" />
      ) : sorted === "desc" ? (
        <ArrowDown className="ml-2 size-4" />
      ) : (
        <ArrowUpDown className="ml-2 size-4 opacity-50" />
      )}
    </Button>
  )
}

export function getColumns({
  currency,
  categoryName,
  onEdit,
  onRestock,
  onDelete,
}: ColumnOptions): ColumnDef<Product>[] {
  const money = new Intl.NumberFormat("fr-TN", {
    style: "currency",
    currency,
    minimumFractionDigits: 3,
  })

  return [
    {
      accessorKey: "name",
      header: ({ column }) => <SortableHeader column={column}>Produit</SortableHeader>,
      cell: ({ row }) => (
        <div className="max-w-xs">
          <div className="truncate font-medium">{row.original.name}</div>
          {row.original.description && (
            <div className="truncate text-xs text-muted-foreground">
              {row.original.description}
            </div>
          )}
        </div>
      ),
    },
    {
      id: "category",
      header: "Catégorie",
      enableSorting: false,
      cell: ({ row }) =>
        categoryName(row.original.categoryId) ?? (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      accessorKey: "price",
      header: ({ column }) => <SortableHeader column={column}>Prix</SortableHeader>,
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{money.format(row.original.price)}</div>
          {row.original.priceBeforeDiscount !== null && (
            <div className="text-xs text-muted-foreground line-through">
              {money.format(row.original.priceBeforeDiscount)}
            </div>
          )}
        </div>
      ),
    },
    {
      id: "margin",
      header: "Marge",
      enableSorting: false,
      cell: ({ row }) => money.format(row.original.price - row.original.cost),
    },
    {
      accessorKey: "stockQuantity",
      header: ({ column }) => <SortableHeader column={column}>Stock</SortableHeader>,
      cell: ({ row }) =>
        row.original.trackStock ? (
          <div className="flex items-center gap-2">
            <span>{row.original.stockQuantity}</span>
            {row.original.lowStock && <Badge variant="destructive">Faible</Badge>}
          </div>
        ) : (
          <span className="text-muted-foreground">Non suivi</span>
        ),
    },
    {
      id: "status",
      header: "Statut",
      enableSorting: false,
      cell: ({ row }) =>
        row.original.active ? (
          <Badge variant="secondary">Actif</Badge>
        ) : (
          <Badge variant="outline">Inactif</Badge>
        ),
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      enableSorting: false,
      cell: ({ row }) => (
        <div className="text-right">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="ghost" size="icon" aria-label="Actions" />}
            >
              <MoreHorizontal className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem className="gap-2" onClick={() => onEdit(row.original)}>
                <Pencil className="size-4" />
                Modifier
              </DropdownMenuItem>
              {row.original.trackStock && (                                       
                <DropdownMenuItem className="gap-2" onClick={() => onRestock(row.original)}>
                  <PackagePlus className="size-4" />
                  Réapprovisionner
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="gap-2 text-destructive"
                onClick={() => onDelete(row.original)}
              >
                <Trash2 className="size-4" />
                Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ]
}