
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Share2,
  ShieldCheck,
  Store,
  TrendingUp,
  Truck,
} from "lucide-react"
import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"

// ---- À adapter ----
const APP_NAME = "Tijara" // nom provisoire de la plateforme
const LOGIN_PATH = "/login"
const REGISTER_PATH = "/signup"
// -------------------

const features = [
  {
    icon: Store,
    title: "Votre boutique en ligne",
    description:
      "Chaque entreprise a son propre lien de boutique, prêt à être partagé avec vos clients.",
  },
  {
    icon: Share2,
    title: "Toutes vos commandes au même endroit",
    description:
      "Site web, Facebook, Instagram ou saisie manuelle : vous retrouvez tout dans une seule liste.",
  },
  {
    icon: BadgeCheck,
    title: "Confirmation avant livraison",
    description:
      "Vérifiez chaque commande avant de l'expédier et évitez les commandes fictives.",
  },
  {
    icon: Truck,
    title: "Suivi de chaque étape",
    description:
      "En attente, confirmée, expédiée, livrée ou retournée : le statut est toujours à jour.",
  },
  {
    icon: TrendingUp,
    title: "Bénéfice calculé pour vous",
    description:
      "Le prix et le coût sont enregistrés à chaque commande. Vos anciens chiffres restent exacts même si vos prix changent.",
  },
  {
    icon: ShieldCheck,
    title: "Des données bien séparées",
    description:
      "Chaque entreprise ne voit que ses propres produits, commandes et clients.",
  },
]

const steps = [
  {
    title: "Créez votre entreprise",
    description: "Inscrivez-vous, donnez un nom à votre boutique et c'est parti.",
  },
  {
    title: "Ajoutez vos produits",
    description: "Renseignez prix et coût, puis partagez le lien de votre boutique.",
  },
  {
    title: "Recevez, confirmez, livrez",
    description: "Traitez vos commandes de la réception jusqu'à la livraison.",
  },
]

const sampleOrders = [
  { number: "CMD-2026-00003", client: "Ali Ben Salah", total: "137.000 TND", status: "Confirmée" },
  { number: "CMD-2026-00002", client: "Salma Trabelsi", total: "64.500 TND", status: "Expédiée" },
  { number: "CMD-2026-00001", client: "Mehdi Jlassi", total: "89.000 TND", status: "Livrée" },
]
const CREATE_COMPANY_PATH = "/create-company" // la route de votre page de création

// null = vérification en cours, true = connecté, false = visiteur
function useIsAuthenticated(): boolean | null {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetch("/api/auth/me", { credentials: "include", signal: controller.signal })
      .then((res) => setAuthenticated(res.ok))
      .catch((e) => {
        if (e.name !== "AbortError") setAuthenticated(false)
      })
    return () => controller.abort()
  }, [])

  return authenticated
}

export default function LandingPage() {
    const authenticated = useIsAuthenticated()
  const startPath = authenticated ? CREATE_COMPANY_PATH : REGISTER_PATH
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* En-tête */}
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <a href="/" className="flex items-center gap-2 font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Store className="size-4" />
            </span>
            {APP_NAME}
          </a>

          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#fonctionnalites" className="hover:text-foreground">
              Fonctionnalités
            </a>
            <a href="#comment-ca-marche" className="hover:text-foreground">
              Comment ça marche
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <a href={LOGIN_PATH} className={buttonVariants({ variant: "ghost" })}>
              Se connecter
            </a>
            <a href={startPath} className={buttonVariants()}>
              Commencer
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:py-24 lg:grid-cols-2">
          <div className="space-y-6">
            <Badge variant="outline">Pour les vendeurs en ligne</Badge>
            <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
              Gérez vos commandes, de la prise de commande à la livraison
            </h1>
            <p className="text-lg text-muted-foreground">
              Créez votre boutique, recevez les commandes de votre site, de
              Facebook et d'Instagram, confirmez-les et suivez chaque livraison,
              sans tableur.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a href={startPath} className={buttonVariants({ size: "lg" })}>
                Créer mon entreprise
                <ArrowRight className="ml-2 size-4" />
              </a>
              <a
                href={LOGIN_PATH}
                className={buttonVariants({ size: "lg", variant: "outline" })}
              >
                Se connecter
              </a>
            </div>
          </div>

          {/* Aperçu illustratif (données fictives) */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-base">Commandes récentes</CardTitle>
              <CardDescription>Aperçu illustratif</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {sampleOrders.map((order) => (
                <div
                  key={order.number}
                  className="flex items-center justify-between gap-4 rounded-lg border p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{order.client}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {order.number}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-sm font-medium">{order.total}</span>
                    <Badge variant="secondary">{order.status}</Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        {/* Fonctionnalités */}
        <section id="fonctionnalites" className="border-t bg-muted/40 py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-4">
            <div className="mx-auto max-w-2xl space-y-3 text-center">
              <h2 className="text-3xl font-bold tracking-tight">
                Tout ce qu'il faut pour vendre sereinement
              </h2>
              <p className="text-muted-foreground">
                Des outils simples pour suivre vos ventes sans vous perdre dans
                les messages et les carnets.
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <Card key={feature.title}>
                  <CardHeader>
                    <div className="mb-2 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <feature.icon className="size-5" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Comment ça marche */}
        <section id="comment-ca-marche" className="py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-4">
            <div className="mx-auto max-w-2xl space-y-3 text-center">
              <h2 className="text-3xl font-bold tracking-tight">
                Comment ça marche
              </h2>
              <p className="text-muted-foreground">Trois étapes pour démarrer.</p>
            </div>

            <ol className="mt-12 grid gap-8 md:grid-cols-3">
              {steps.map((step, index) => (
                <li key={step.title} className="space-y-3">
                  <span className="flex size-10 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground">
                    {index + 1}
                  </span>
                  <h3 className="text-lg font-semibold">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Appel à l'action final */}
        <section className="px-4 pb-16 md:pb-24">
          <div className="mx-auto max-w-4xl rounded-2xl bg-primary px-6 py-12 text-center text-primary-foreground md:px-12">
            <h2 className="text-3xl font-bold tracking-tight">
              Prêt à organiser vos commandes ?
            </h2>
            <p className="mt-3 text-primary-foreground/80">
              Créez votre entreprise et recevez votre première commande.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <a
                href={startPath}
                className={buttonVariants({ size: "lg", variant: "secondary" })}
              >
                <CheckCircle2 className="mr-2 size-4" />
                Créer mon entreprise
              </a>
              <a
                href={LOGIN_PATH}
                className={cn(
                  buttonVariants({ size: "lg", variant: "outline" }),
                  "border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                )}
              >
                J'ai déjà un compte
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Pied de page */}
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row">
          <span>
            © {new Date().getFullYear()} {APP_NAME}. Tous droits réservés.
          </span>
          <div className="flex gap-4">
            <a href={LOGIN_PATH} className="hover:text-foreground">
              Se connecter
            </a>
            <a href={REGISTER_PATH} className="hover:text-foreground">
              Créer un compte
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
