import { useState, useEffect, useCallback } from "react";
import { Bell } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getNotifications, marquerCommeLue, Notification } from "@/services/notificationService";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useNavigate } from "react-router-dom";

const NotificationBell = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const data = await getNotifications();
      setNotifications(data);
    } catch (error) {
      console.error("Erreur chargement notifications:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, [loadNotifications]);

  const markRead = async (id: number) => {
    try {
      await marquerCommeLue(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id)); // disparaît de la liste
    } catch (error) {
      console.error("Erreur lors du marquage:", error);
    }
  };

  const handleClick = (notif: Notification) => {
    markRead(notif.id);
    if (notif.lien) navigate(notif.lien);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="relative p-1.5 rounded-lg hover:bg-sidebar-accent/50 transition-colors">
          <Bell className="h-5 w-5 text-sidebar-foreground/70" />
          {notifications.length > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
              {notifications.length > 99 ? "99+" : notifications.length}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="border-b border-border px-4 py-3 flex justify-between items-center">
          <h4 className="font-heading text-sm font-semibold">Notifications</h4>
          {notifications.length > 0 && (
            <button
              onClick={async () => {
                await Promise.all(notifications.map(n => marquerCommeLue(n.id)));
                setNotifications([]);
              }}
              className="text-xs text-primary hover:underline"
            >
              Tout marquer comme lu
            </button>
          )}
        </div>
        <div className="max-h-64 overflow-y-auto">
          {loading ? (
            <p className="px-4 py-6 text-center text-sm text-muted-foreground">Chargement...</p>
          ) : notifications.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-muted-foreground">Aucune notification</p>
          ) : (
            notifications.map((n) => (
              <button
                key={n.id}
                onClick={() => handleClick(n)}
                className="w-full text-left px-4 py-3 border-b border-border last:border-0 hover:bg-muted/50 transition-colors bg-primary/5"
              >
                <p className="text-sm font-medium text-foreground">{n.message}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {new Date(n.createdAt).toLocaleString("fr-FR")}
                </p>
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default NotificationBell;