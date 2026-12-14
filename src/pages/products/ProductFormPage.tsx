import { useState, type FormEvent, type ReactNode } from "react"
import { Link, useNavigate, useParams } from "react-router"

import { ApiError, type Product } from "@/api/products"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useCompanies } from "@/hooks/use-my-company"
import {
  useCategories,
  useCreateProduct,
  useProduct,
  useUpdateProduct,
} from "@/hooks/use-products"

const PRODUCTS_PATH = "/products"

const fieldClass =
  "w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"

type FormState = {
  name: string
  description: string
  categoryId: string
  priceBeforeDiscount: string
  price: string
  cost: string
  deliveryFee: string
  deliveryCost: string
  trackStock: boolean
  stockQuantity: string
  lowStockThreshold: string
  allowOpenBeforePayment: boolean
  fragile: boolean
  packagingNote: string
  active: boolean
}

const emptyForm: FormState = {
  name: "",
  description: "",
  categoryId: "",
  priceBeforeDiscount: "",
  price: "",
  cost: "0",
  deliveryFee: "0",
  deliveryCost: "0",
  trackStock: true,
  stockQuantity: "0",
  lowStockThreshold: "5",
  allowOpenBeforePayment: false,
  fragile: false,
  packagingNote: "",
  active: true,
}

const toForm = (p: Product): FormState => ({
  name: p.name,
  description: p.description ?? "",
  categoryId: p.categoryId ?? "",
  priceBeforeDiscount: p.priceBeforeDiscount?.toString() ?? "",
  price: p.price.toString(),
  cost: p.cost.toString(),
  deliveryFee: p.deliveryFee.toString(),
  deliveryCost: p.deliveryCost.toString(),
  trackStock: p.trackStock,
  stockQuantity: p.stockQuantity.toString(),
  lowStockThreshold: p.lowStockThreshold.toString(),
  allowOpenBeforePayment: p.allowOpenBeforePayment,
  fragile: p.fragile,
  packagingNote: p.packagingNote ?? "",
  active: p.active,
})

const num = (s: string) => Number(s.trim().replace(",", "."))

function Field({
  label, error, hint, children,
}: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

function Check({
  label, checked, onChange,
}: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        className="size-4 accent-primary"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  )
}

// ---------- Formulaire ----------
function ProductForm({ product }: { product?: Product }) {
  const navigate = useNavigate()
  const { activeCompany } = useCompanies()
  const companyId = activeCompany?.id
  const currency = activeCompany?.currency ?? "TND"
  const isEdit = !!product

  const { data: categories = [] } = useCategories()
  const create = useCreateProduct(companyId)
  const update = useUpdateProduct(companyId, product?.id ?? "")
  const saving = create.isPending || update.isPending

  const [form, setForm] = useState<FormState>(product ? toForm(product) : emptyForm)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  function validate(): Record<string, string> {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = "Le nom est obligatoire."
    for (const key of ["price", "cost", "deliveryFee", "deliveryCost"] as const) {
      const v = num(form[key])
      if (form[key].trim() === "" || Number.isNaN(v) || v < 0) e[key] = "Montant invalide."
    }
    if (form.priceBeforeDiscount.trim() !== "") {
      const v = num(form.priceBeforeDiscount)
      if (Number.isNaN(v) || v < 0) e.priceBeforeDiscount = "Montant invalide."
      else if (!e.price && v < num(form.price))
        e.priceBeforeDiscount = "Doit être supérieur ou égal au prix de vente."
    }
    if (form.trackStock) {
      if (!Number.isInteger(num(form.lowStockThreshold)) || num(form.lowStockThreshold) < 0)
        e.lowStockThreshold = "Nombre entier positif attendu."
      if (!isEdit && (!Number.isInteger(num(form.stockQuantity)) || num(form.stockQuantity) < 0))
        e.stockQuantity = "Nombre entier positif attendu."
    }
    return e
  }

  async function handleSubmit(ev: FormEvent) {
    ev.preventDefault()
    setFormError(null)
    const clientErrors = validate()
    setErrors(clientErrors)
    if (Object.keys(clientErrors).length) return

    const input = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      categoryId: form.categoryId || null,
      priceBeforeDiscount: form.priceBeforeDiscount.trim() ? num(form.priceBeforeDiscount) : null,
      price: num(form.price),
      cost: num(form.cost),
      deliveryFee: num(form.deliveryFee),
      deliveryCost: num(form.deliveryCost),
      trackStock: form.trackStock,
      lowStockThreshold: num(form.lowStockThreshold) || 0,
      allowOpenBeforePayment: form.allowOpenBeforePayment,
      fragile: form.fragile,
      packagingNote: form.packagingNote.trim() || null,
      active: form.active,
    }

    try {
      if (isEdit) await update.mutateAsync(input)
      else await create.mutateAsync({ ...input, stockQuantity: num(form.stockQuantity) || 0 })
      navigate(PRODUCTS_PATH)
    } catch (err) {
      if (err instanceof ApiError) {
        if (Object.keys(err.fieldErrors).length) setErrors(err.fieldErrors)
        setFormError(
          err.status === 404 ? "Produit introuvable." : err.message !== String(err.status)
            ? err.message : "Enregistrement impossible."
        )
      } else {
        setFormError("Erreur réseau. Réessayez.")
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {isEdit ? "Modifier le produit" : "Nouveau produit"}
        </h1>
        <p className="text-sm text-muted-foreground">
          Les champs avec * sont obligatoires.
        </p>
      </div>

      {formError && (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {formError}
        </div>
      )}

      <Card>
        <CardHeader><CardTitle>Informations</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Field label="Nom *" error={errors.name}>
            <Input value={form.name} onChange={(e) => set("name", e.target.value)} maxLength={200} />
          </Field>
          <Field label="Description" error={errors.description}>
            <textarea
              className={fieldClass}
              rows={3}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </Field>
          <Field label="Catégorie" error={errors.categoryId}>
            <select
              className={fieldClass}
              value={form.categoryId}
              onChange={(e) => set("categoryId", e.target.value)}
            >
              <option value="">Aucune</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Prix ({currency})</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="Prix de vente *" error={errors.price}>
            <Input inputMode="decimal" value={form.price} onChange={(e) => set("price", e.target.value)} />
          </Field>
          <Field
            label="Prix avant remise"
            error={errors.priceBeforeDiscount}
            hint="Affiché barré si renseigné."
          >
            <Input
              inputMode="decimal"
              value={form.priceBeforeDiscount}
              onChange={(e) => set("priceBeforeDiscount", e.target.value)}
            />
          </Field>
          <Field label="Coût d'achat" error={errors.cost} hint="Sert à calculer votre marge.">
            <Input inputMode="decimal" value={form.cost} onChange={(e) => set("cost", e.target.value)} />
          </Field>
          <div />
          <Field label="Frais de livraison (client)" error={errors.deliveryFee}>
            <Input inputMode="decimal" value={form.deliveryFee} onChange={(e) => set("deliveryFee", e.target.value)} />
          </Field>
          <Field label="Coût de livraison (vous)" error={errors.deliveryCost}>
            <Input inputMode="decimal" value={form.deliveryCost} onChange={(e) => set("deliveryCost", e.target.value)} />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Stock</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Check label="Suivre le stock de ce produit" checked={form.trackStock} onChange={(v) => set("trackStock", v)} />
          {form.trackStock && (
            <div className="grid gap-4 sm:grid-cols-2">
              {isEdit ? (
                <Field label="Quantité en stock" hint="Modifiable uniquement via un ajustement de stock.">
                  <Input value={form.stockQuantity} disabled />
                </Field>
              ) : (
                <Field label="Quantité initiale" error={errors.stockQuantity}>
                  <Input inputMode="numeric" value={form.stockQuantity} onChange={(e) => set("stockQuantity", e.target.value)} />
                </Field>
              )}
              <Field label="Seuil de stock faible" error={errors.lowStockThreshold}>
                <Input inputMode="numeric" value={form.lowStockThreshold} onChange={(e) => set("lowStockThreshold", e.target.value)} />
              </Field>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Livraison et statut</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Check label="Le client peut ouvrir le colis avant de payer" checked={form.allowOpenBeforePayment} onChange={(v) => set("allowOpenBeforePayment", v)} />
          <Check label="Produit fragile" checked={form.fragile} onChange={(v) => set("fragile", v)} />
          <Field label="Note d'emballage" error={errors.packagingNote}>
            <Input value={form.packagingNote} onChange={(e) => set("packagingNote", e.target.value)} />
          </Field>
          <Check label="Produit actif (visible et commandable)" checked={form.active} onChange={(v) => set("active", v)} />
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Link to={PRODUCTS_PATH} className={buttonVariants({ variant: "outline" })}>
          Annuler
        </Link>
        <Button type="submit" disabled={saving}>
          {saving ? "Enregistrement…" : isEdit ? "Enregistrer" : "Créer le produit"}
        </Button>
      </div>
    </form>
  )
}

// ---------- Page (charge le produit en mode édition) ----------
export default function ProductFormPage() {
  const { id } = useParams()
  const { data: product, isPending, isError } = useProduct(id)

  if (!id) return <ProductForm />

  if (isPending) return <p className="p-6 text-sm text-muted-foreground">Chargement…</p>
  if (isError || !product)
    return (
      <div className="p-6 text-sm">
        Produit introuvable.{" "}
        <Link to={PRODUCTS_PATH} className="underline">Retour à la liste</Link>
      </div>
    )

  // key : réinitialise le formulaire si on change de produit
  return <ProductForm key={product.id} product={product} />
}