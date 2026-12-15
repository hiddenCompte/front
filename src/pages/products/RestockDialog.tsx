import { useState, type FormEvent } from "react"

import { ApiError, type Product } from "@/api/products"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useRestockProduct } from "@/hooks/use-products"

type Props = {
  product: Product
  companyId: string | undefined
  onClose: () => void
}

export function RestockDialog({ product, companyId, onClose }: Props) {
  const restock = useRestockProduct(companyId)
  const [quantity, setQuantity] = useState("")
  const [note, setNote] = useState("")
  const [error, setError] = useState<string | null>(null)

  const qty = Number(quantity)
  const validQty = Number.isInteger(qty) && qty >= 1 && qty <= 1_000_000

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (!validQty) {
      setError("Entrez une quantité entière comprise entre 1 et 1 000 000.")
      return
    }
    try {
      await restock.mutateAsync({
        id: product.id,
        quantity: qty,
        note: note.trim() || undefined,
      })
      onClose()
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.fieldErrors.quantity ?? err.fieldErrors.note ?? err.message)
      } else {
        setError("Erreur réseau. Réessayez.")
      }
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Réapprovisionner</DialogTitle>
            <DialogDescription>
              {product.name} — stock actuel : {product.stockQuantity}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <Label htmlFor="restock-qty">Quantité reçue *</Label>
            <Input
              id="restock-qty"
              inputMode="numeric"
              autoFocus
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Ex. 20"
            />
            {validQty && (
              <p className="text-xs text-muted-foreground">
                Nouveau stock : {product.stockQuantity + qty}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="restock-note">Note (facultatif)</Label>
            <Input
              id="restock-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={255}
              placeholder="Ex. Arrivage fournisseur"
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" disabled={restock.isPending}>
              {restock.isPending ? "Enregistrement…" : "Ajouter au stock"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}