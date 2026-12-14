
import { useEffect, useState, type FormEvent } from "react"
import { ChevronDown, Loader2, Store } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

// ---- À adapter ----
const LOGIN_PATH = "/login"
const DASHBOARD_PATH = "/home"
// Début du lien public de la boutique, affiché dans l'aperçu
const SHOP_URL_PREFIX = `${window.location.host}/`
// -------------------

const GOVERNORATES = [
  "Ariana", "Béja", "Ben Arous", "Bizerte", "Gabès", "Gafsa", "Jendouba",
  "Kairouan", "Kasserine", "Kébili", "Le Kef", "Mahdia", "La Manouba",
  "Médenine", "Monastir", "Nabeul", "Sfax", "Sidi Bouzid", "Siliana",
  "Sousse", "Tataouine", "Tozeur", "Tunis", "Zaghouan",
]

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

type FieldErrors = Record<string, string>

// Même logique que le SlugGenerator du backend
function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100)
    .replace(/-+$/, "")
}

function getCookie(name: string): string | null {
  const row = document.cookie.split("; ").find((r) => r.startsWith(name + "="))
  return row ? decodeURIComponent(row.slice(name.length + 1)) : null
}

// Le cookie XSRF-TOKEN est posé par GET /api/auth/csrf
async function csrfHeaders(): Promise<Record<string, string>> {
  let token = getCookie("XSRF-TOKEN")
  if (!token) {
    await fetch("/api/auth/csrf", { credentials: "include" })
    token = getCookie("XSRF-TOKEN")
  }
  return token ? { "X-XSRF-TOKEN": token } : {}
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="text-sm text-destructive">{message}</p>
}

export default function CreateCompanyPage() {
  const [checking, setChecking] = useState(true)

  const [name, setName] = useState("")
  const [slug, setSlug] = useState("")
  const [slugTouched, setSlugTouched] = useState(false)

  const [moreOpen, setMoreOpen] = useState(false)
  const [phone, setPhone] = useState("")
  const [governorate, setGovernorate] = useState("")
  const [city, setCity] = useState("")
  const [address, setAddress] = useState("")
  const [email, setEmail] = useState("")
  const [taxId, setTaxId] = useState("")

  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)

  // Le lien généré suit le nom tant que l'utilisateur ne l'a pas modifié
  const displayedSlug = slugTouched ? slug : slugify(name)

  // Redirections : déjà une entreprise, ou pas connecté
  useEffect(() => {
  const controller = new AbortController()
  fetch("/api/companies", { credentials: "include", signal: controller.signal })
    .then((res) => {
      if (res.status === 401 || res.status === 403) window.location.assign(LOGIN_PATH)
      else setChecking(false)
    })
    .catch((e) => {
      if (e.name !== "AbortError") setChecking(false)
    })
  return () => controller.abort()
}, [])

  function validate(): FieldErrors {
    const next: FieldErrors = {}
    if (!name.trim()) next.name = "Le nom de la boutique est obligatoire."
    if (slugTouched) {
      if (slug.length < 3) next.slug = "Au moins 3 caractères."
      else if (!SLUG_PATTERN.test(slug))
        next.slug = "Lettres minuscules, chiffres et tirets uniquement."
    }
    return next
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setFormError(null)

    const clientErrors = validate()
    setErrors(clientErrors)
    if (Object.keys(clientErrors).length > 0) return

    // On n'envoie que les champs remplis. Sans slug choisi par l'utilisateur,
    // le serveur en génère un unique (avec suffixe -2, -3… si besoin).
    const body: Record<string, string> = { name: name.trim() }
    if (slugTouched) body.slug = slug
    const optional = { phone, governorate, city, address, email, taxId }
    for (const [key, value] of Object.entries(optional)) {
      if (value.trim()) body[key] = value.trim()
    }

    setSubmitting(true)
    try {
      const res = await fetch("/api/companies", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", ...(await csrfHeaders()) },
        body: JSON.stringify(body),
      })

      if (res.status === 201) {
        window.location.assign(DASHBOARD_PATH)
        return
      }

      const problem = await res.json().catch(() => null)

      if (res.status === 400 && problem?.errors) {
        setErrors(problem.errors)
        // Ouvre la section repliable si l'erreur concerne un champ qui s'y trouve
        const hidden = ["phone", "governorate", "city", "address", "email", "taxId"]
        if (hidden.some((f) => problem.errors[f])) setMoreOpen(true)
      } else if (res.status === 401) {
        window.location.assign(LOGIN_PATH)
      } else if (res.status === 409) {
        const detail: string = problem?.detail ?? ""
        if (detail.includes("lien de boutique")) {
          setErrors({ slug: detail })
        } else {
          setFormError(detail || "Impossible de créer la boutique.")
        }
      } else if (res.status === 403) {
      } else if (res.status === 403) {
        setFormError("Session expirée. Rechargez la page puis réessayez.")
      } else {
        setFormError("Une erreur est survenue. Veuillez réessayer.")
      }
    } catch {
      setFormError("Impossible de joindre le serveur. Vérifiez votre connexion.")
    } finally {
      setSubmitting(false)
    }
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Store className="size-6" />
          </div>
          <CardTitle className="text-2xl">Créez votre boutique</CardTitle>
          <CardDescription>
            Il suffit d'un nom pour commencer. Vous pourrez compléter le reste plus tard.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            {/* Champs principaux */}
            <div className="space-y-2">
              <Label htmlFor="name">Nom de la boutique</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Boutique Salma"
                maxLength={150}
                autoFocus
                aria-invalid={!!errors.name}
              />
              <FieldError message={errors.name} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">Lien de votre boutique</Label>
              <div className="flex items-center gap-2">
                <span className="shrink-0 text-sm text-muted-foreground">
                  {SHOP_URL_PREFIX}
                </span>
                <Input
                  id="slug"
                  value={displayedSlug}
                  onChange={(e) => {
                    const value = e.target.value.toLowerCase().replace(/\s+/g, "-")
                    setSlug(value)
                    setSlugTouched(value.length > 0)
                  }}
                  placeholder="boutique-salma"
                  maxLength={100}
                  autoComplete="off"
                  aria-invalid={!!errors.slug}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Ce lien ne pourra plus être modifié après la création.
              </p>
              <FieldError message={errors.slug} />
            </div>

            {/* Informations facultatives */}
            <Collapsible open={moreOpen} onOpenChange={setMoreOpen}>
              <CollapsibleTrigger className="flex w-full items-center justify-between rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted">
                Plus d'informations (facultatif)
                <ChevronDown
                  className={`size-4 transition-transform ${moreOpen ? "rotate-180" : ""}`}
                />
              </CollapsibleTrigger>

              <CollapsibleContent>
                <div className="space-y-4 pt-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="phone">Téléphone</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="98 123 456"
                        maxLength={30}
                        aria-invalid={!!errors.phone}
                      />
                      <FieldError message={errors.phone} />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email de la boutique</Label>
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="contact@boutique.tn"
                        maxLength={254}
                        aria-invalid={!!errors.email}
                      />
                      <FieldError message={errors.email} />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="governorate">Gouvernorat</Label>
                      <select
                        id="governorate"
                        value={governorate}
                        onChange={(e) => setGovernorate(e.target.value)}
                        className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                      >
                        <option value="">Choisir…</option>
                        {GOVERNORATES.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                      <FieldError message={errors.governorate} />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="city">Ville</Label>
                      <Input
                        id="city"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        maxLength={100}
                        aria-invalid={!!errors.city}
                      />
                      <FieldError message={errors.city} />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Adresse</Label>
                    <Input
                      id="address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      maxLength={255}
                      aria-invalid={!!errors.address}
                    />
                    <FieldError message={errors.address} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="taxId">Matricule fiscal</Label>
                    <Input
                      id="taxId"
                      value={taxId}
                      onChange={(e) => setTaxId(e.target.value)}
                      maxLength={50}
                      aria-invalid={!!errors.taxId}
                    />
                    <FieldError message={errors.taxId} />
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>

            {formError && (
              <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {formError}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting && <Loader2 className="mr-2 size-4 animate-spin" />}
              {submitting ? "Création en cours…" : "Créer ma boutique"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
