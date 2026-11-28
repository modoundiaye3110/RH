import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { 
  LayoutDashboard, CalendarDays, Receipt, Users, UserCircle, LogOut, 
  FileText, Settings, ListChecks, Briefcase, UserPlus, ArrowUpRight, 
  Network, Heart, BriefcaseBusiness, DollarSign, MessageSquare, Coins, FileSignature
} from "lucide-react";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarGroupContent, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarFooter, SidebarHeader, useSidebar } from "@/components/ui/sidebar";
import NotificationBell from "@/components/NotificationBell";
import { Badge } from "@/components/ui/badge";

const AdminSidebar = () => {
  const { user, logout, unreadCount } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  if (!user) return null;
  const isActive = (path: string) => location.pathname.startsWith(path);

  const mainLinks = [
    { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/admin/employes", label: "Employés", icon: Users },
    { to: "/admin/groupes", label: "Groupes", icon: Users },
    { to: "/admin/organigramme", label: "Organigramme", icon: Network },
    { to: "/admin/conges", label: "Congés", icon: CalendarDays },
    { to: "/admin/calendrier", label: "Calendrier", icon: CalendarDays },
    { to: "/admin/notes-frais", label: "Notes de frais", icon: Receipt },
    { to: "/admin/soldes", label: "Soldes congés", icon: ListChecks },
    { to: "/admin/mutations", label: "Mutations & Promotions", icon: ArrowUpRight },
    { to: "/admin/documents", label: "Documents", icon: FileText },
    { to: "/admin/sante-securite", label: "Santé & sécurité", icon: Heart },
    { to: "/admin/departs", label: "Départs", icon: BriefcaseBusiness },
    { to: "/admin/contrats", label: "Contrats", icon: FileSignature },
    { to: "/admin/paie", label: "Paiement", icon: Coins },
    { to: "/admin/depenses-rh", label: "Dépenses RH", icon: DollarSign },
    { to: "/admin/messagerie", label: "Messagerie", icon: MessageSquare },
  ];

  const recrutementLinks = [
    { to: "/admin/recrutement/offres", label: "Offres d'emploi", icon: Briefcase },
    { to: "/admin/recrutement/candidats", label: "Candidats", icon: UserPlus },
  ];

  const configLinks = [
    { to: "/admin/parametres", label: "Paramètres Jours Fériés", icon: Settings },
  ];

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarHeader className="p-4">
        <Link to="/admin/dashboard" className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0F172A] to-[#1E3A5F] text-[10px] font-extrabold tracking-wider text-[#D4AF37] ring-2 ring-[#D4AF37]/60 shadow-md">
            MN
          </div>
          {!collapsed && <span className="font-heading text-lg font-bold text-sidebar-foreground">GestionRH</span>}
        </Link>
      </SidebarHeader>
      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupLabel className="text-primary/60 uppercase text-[10px] tracking-widest">Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainLinks.map((l) => (
                <SidebarMenuItem key={l.to}>
                  <SidebarMenuButton asChild isActive={isActive(l.to)} tooltip={l.label}>
                    <Link to={l.to} className="relative">
                      <l.icon className="h-5 w-5" />
                      <span>{l.label}</span>
                      {l.to === "/admin/messagerie" && unreadCount > 0 && (
                        <Badge className="ml-auto h-5 min-w-5 px-1.5 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold">
                          {unreadCount > 99 ? '99+' : unreadCount}
                        </Badge>
                      )}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-primary/60 uppercase text-[10px] tracking-widest">Recrutement</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {recrutementLinks.map((l) => (
                <SidebarMenuItem key={l.to}>
                  <SidebarMenuButton asChild isActive={isActive(l.to)} tooltip={l.label}>
                    <Link to={l.to}>
                      <l.icon className="h-5 w-5" />
                      <span>{l.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-primary/60 uppercase text-[10px] tracking-widest">Configuration</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {configLinks.map((l) => (
                <SidebarMenuItem key={l.to}>
                  <SidebarMenuButton asChild isActive={isActive(l.to)} tooltip={l.label}>
                    <Link to={l.to}>
                      <l.icon className="h-5 w-5" />
                      <span>{l.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={isActive("/admin/profil")} tooltip="Profil">
                  <Link to="/admin/profil">
                    <UserCircle className="h-5 w-5" />
                    <span>Profil</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3">
        {!collapsed && (
          <div className="mb-2 flex items-center justify-between rounded-lg bg-sidebar-accent px-3 py-2.5 border border-sidebar-border">
            <div>
              <p className="text-sm font-medium text-sidebar-foreground">{user.prenom} {user.nom}</p>
              <p className="text-xs text-primary/60">{user.role}</p>
            </div>
            <NotificationBell />
          </div>
        )}
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={() => { logout(); navigate("/login"); }} tooltip="Déconnexion">
              <LogOut className="h-5 w-5" />
              <span>Déconnexion</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
};

export default AdminSidebar;