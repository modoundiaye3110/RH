import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import RHSidebar from "@/components/RHSidebar";
import ThemeToggle from "@/components/ui/ThemeToggle";
import type { ReactNode } from "react";

const RHLayout = ({ children, title }: { children: ReactNode; title: string }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex min-h-screen items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;
  if (!user || user.role !== "RH") return <Navigate to="/login" replace />;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <RHSidebar />
        <div className="flex-1 flex flex-col">
          <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b px-4 sm:px-6">
            <SidebarTrigger />
            <h1 className="text-lg font-semibold">{title}</h1>
            <div className="ml-auto"><ThemeToggle /></div>
          </header>
          <main className="flex-1 p-4">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default RHLayout;