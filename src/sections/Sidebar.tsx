
import { useState } from "react"
import type { LucideIcon  } from "lucide-react"
import {
  BookOpen,
  Bot,
  ChevronRight,
  ChevronsUpDown,
  Package,
  GalleryVerticalEnd,
  ShoppingBag,
  Boxes,
  Map,
  MoreHorizontal,
  PieChart,
  Settings2,
  Settings, 
  LogOut,
  Check,
  Plus,
} from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { useCompanies } from "@/hooks/use-my-company"
import { DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Link,useLocation } from "react-router"


const SETTINGS_PATH = "/settings" // à remplacer par votre vraie route
const LOGIN_PATH = "/login" // à remplacer par votre vraie route
const CREATE_COMPANY_PATH = "/create-company" // à remplacer par votre vraie route
type NavItem = {
  title: string
  icon: LucideIcon
  items: { title: string; url: string }[]
}

const navMain: NavItem[] = [
  {
    title: "Models",
    icon: Bot,
    items: [
      { title: "Genesis", url: "#" },
      { title: "Explorer", url: "#" },
      { title: "Quantum", url: "#" },
    ],
  },
  {
    title: "Documentation",
    icon: BookOpen,
    items: [
      { title: "Introduction", url: "#" },
      { title: "Get Started", url: "#" },
      { title: "Tutorials", url: "#" },
      { title: "Changelog", url: "#" },
    ],
  },
  {
    title: "Settings",
    icon: Settings2,
    items: [
      { title: "General", url: "#" },
      { title: "Team", url: "#" },
      { title: "Billing", url: "#" },
      { title: "Limits", url: "#" },
    ],
  },
]

const projects = [
  { name: "Products", url: "/products", icon: Boxes },
  { name: "Sales & Marketing", url: "#", icon: PieChart },
  { name: "Travel", url: "#", icon: Map },
]

function CollapsibleNavItem({ item }: { item: NavItem }) {
  const [open, setOpen] = useState(false)
  return (
    <SidebarMenuItem>
      <SidebarMenuButton tooltip={item.title} onClick={() => setOpen(!open)}>
        <item.icon />
        <span>{item.title}</span>
        <ChevronRight
          className={`ml-auto transition-transform duration-200 ${
            open ? "rotate-90" : ""
          }`}
        />
      </SidebarMenuButton>
      {open && (
        <SidebarMenuSub>
          {item.items.map((sub) => (
            <SidebarMenuSubItem key={sub.title}>
              <SidebarMenuSubButton href={sub.url}>
                <span>{sub.title}</span>
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      )}
    </SidebarMenuItem>
  )
}
async function logout() {
  const row = document.cookie.split("; ").find((r) => r.startsWith("XSRF-TOKEN="))
  const token = row ? decodeURIComponent(row.slice("XSRF-TOKEN=".length)) : null
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
      headers: token ? { "X-XSRF-TOKEN": token } : {},
    })
  } finally {
    window.location.assign(LOGIN_PATH)
  }
}

export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & { user: { email: string } }) {
  const name = user.email.split("@")[0]
  const { activeCompany, companies, loading, switchTo } = useCompanies()
  const { pathname } = useLocation()
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger render={<SidebarMenuButton size="lg" />}>
              <div className="flex aspect-square size-8 items-center justify-center overflow-hidden rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                {activeCompany?.logoUrl ? (
                  <img src={activeCompany.logoUrl} alt="" className="size-full object-cover" />
                ) : (
                  <GalleryVerticalEnd className="size-4" />
                )}
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">
                  {loading ? "Chargement…" : (activeCompany?.name ?? "Aucune boutique")}
                </span>
                <span className="truncate text-xs">{activeCompany?.slug ?? ""}</span>
              </div>
              <ChevronsUpDown className="ml-auto size-4" />
            </DropdownMenuTrigger>

            <DropdownMenuContent
              side="bottom"
              align="start"
              sideOffset={4}
              className="w-(--anchor-width) min-w-56"
            >
              {/* Toutes les boutiques, la boutique active est cochée */}
              {companies.map((c) => (
                <DropdownMenuItem
                  key={c.id}
                  className="gap-2"
                  onClick={() => c.id !== activeCompany?.id && switchTo(c.id)}
                >
                  <div className="flex size-6 items-center justify-center overflow-hidden rounded-md border">
                    {c.logoUrl ? (
                      <img src={c.logoUrl} alt="" className="size-full object-cover" />
                    ) : (
                      <GalleryVerticalEnd className="size-3.5" />
                    )}
                  </div>
                  <span className="flex-1 truncate">{c.name}</span>
                  {c.id === activeCompany?.id && <Check className="size-4" />}
                </DropdownMenuItem>
              ))}

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className="gap-2"
                onClick={() => window.location.assign(CREATE_COMPANY_PATH)}
              >
                <div className="flex size-6 items-center justify-center rounded-md border bg-transparent">
                  <Plus className="size-4" />
                </div>
                <span className="text-muted-foreground">Créer une boutique</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>
  

      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {navMain.map((item) => (
              <CollapsibleNavItem key={item.title} item={item} />
            ))}
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup className="group-data-[collapsible=icon]:hidden">
          <SidebarGroupLabel>Projects</SidebarGroupLabel>
          <SidebarMenu>
            {projects.map((project) => (
              <SidebarMenuItem key={project.name}>
                <SidebarMenuButton 
                render={<Link to={project.url} />}
                isActive={pathname.startsWith(project.url)}
                tooltip={project.name}>
                  <project.icon />
                  <span>{project.name}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
            <SidebarMenuItem>
              <SidebarMenuButton className="text-sidebar-foreground/70">
                <MoreHorizontal className="text-sidebar-foreground/70" />
                <span>More</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
        <DropdownMenuTrigger render={<SidebarMenuButton size="lg" />}>
          <Avatar className="h-8 w-8 rounded-lg">
            <AvatarFallback className="rounded-lg">
              {name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">{name}</span>
            <span className="truncate text-xs">{user.email}</span>
          </div>
          <ChevronsUpDown className="ml-auto size-4" />
        </DropdownMenuTrigger>

        <DropdownMenuContent
          side="top"
          align="start"
          sideOffset={4}
          className="w-(--anchor-width) min-w-56"
        >
          <DropdownMenuItem onClick={() => window.location.assign(SETTINGS_PATH)}>
            <Settings className="size-4" />
            Paramètres
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={logout}>
            <LogOut className="size-4" />
            Se déconnecter
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}

export default AppSidebar

