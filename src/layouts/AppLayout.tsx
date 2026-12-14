import { Outlet ,useLocation,useNavigate , Link } from "react-router"
import { AppSidebar } from "@/sections/Sidebar"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { getMe } from "@/lib/auth"
import { Fragment, useEffect, useState } from "react"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {Separator} from "@/components/ui/separator"

const labels: Record<string, string> = {
  dashboard: "Tableau de bord",
  settings: "Paramètres",
}

const formatSegment = (segment: string) =>
  labels[segment] ??
  decodeURIComponent(segment)
    .replace(/-/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase())

export default function AppLayout() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [user, setUser] = useState<{ email: string } | null>(null)

  useEffect(() => {
    getMe()
      .then((u) => (u ? setUser(u) : navigate("/login")))
      .catch(() => navigate("/login"))
  }, [navigate])

  if (!user) return null

    const segments = pathname.split("/").filter(Boolean)
  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />

          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                 <BreadcrumbLink render={<Link to="/" />}>Accueil</BreadcrumbLink>
              </BreadcrumbItem>

              {segments.map((segment, index) => {
                const href = "/" + segments.slice(0, index + 1).join("/")
                const isLast = index === segments.length - 1

                return (
                  <Fragment key={href}>
                    <BreadcrumbSeparator className="hidden md:block" />
                    <BreadcrumbItem>
                      {isLast ? (
                        <BreadcrumbPage>{formatSegment(segment)}</BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink render={<Link to={href} />}>
                          {formatSegment(segment)}
                        </BreadcrumbLink>
                      )}
                    </BreadcrumbItem>
                  </Fragment>
                )
              })
              }
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}