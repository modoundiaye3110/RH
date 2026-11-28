import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import ManagerSidebar from "@/components/ManagerSidebar";
import ThemeToggle from "@/components/ui/ThemeToggle";
import type { ReactNode } from "react";

const ManagerLayout = ({ children, title }: { children: ReactNode; title: string }) => {
  const { user, token, loading } = useAuth();
  if (loading) return <div className="flex min-h-screen items-center justify-center bg-background"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;
  if (!token || !user || user.role !== "MANAGER") return <Navigate to="/login" replace />;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <ManagerSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-border bg-card backdrop-blur-lg px-4 sm:px-6 shadow-sm">
            <SidebarTrigger />
            <h1 className="font-heading text-lg font-semibold text-card-foreground truncate">{title}</h1>
            <div className="ml-auto"><ThemeToggle /></div>
          </header>
          <main className="flex-1">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default ManagerLayout;