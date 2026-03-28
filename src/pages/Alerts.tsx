import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, BookOpen, Award, Clock, Info, ArrowLeft, Trash2, CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface NotificationData {
  _id: string;
  title: string;
  message: string;
  type: "admission" | "scholarship" | "deadline" | "system";
  isRead: boolean;
  createdAt: string;
}

const typeConfig: Record<NotificationData["type"], { label: string; icon: React.ReactNode; color: string }> = {
  admission: { label: "Admission", icon: <BookOpen className="h-4 w-4" />, color: "bg-primary/10 text-primary" },
  scholarship: { label: "Scholarship", icon: <Award className="h-4 w-4" />, color: "bg-accent/10 text-accent-foreground" },
  deadline: { label: "Deadline", icon: <Clock className="h-4 w-4" />, color: "bg-destructive/10 text-destructive" },
  system: { label: "System", icon: <Info className="h-4 w-4" />, color: "bg-muted text-muted-foreground" },
};

const filterOptions: (NotificationData["type"] | "all")[] = ["all", "admission", "scholarship", "deadline", "system"];

const Alerts = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [filter, setFilter] = useState<NotificationData["type"] | "all">("all");
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const res = await api.get("/notifications");
      setNotifications(res.data.data);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const filtered = filter === "all" ? notifications : notifications.filter((a) => a.type === filter);

  const markAsRead = async (id: string) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (error) {
      toast({ title: "Error", description: "Could not mark as read", variant: "destructive" });
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      await api.delete(`/notifications/${id}`);
      setNotifications(notifications.filter(n => n._id !== id));
      toast({ title: "Deleted", description: "Notification removed" });
    } catch (error) {
      toast({ title: "Error", description: "Could not delete notification", variant: "destructive" });
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
          <div className="flex-1 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Newsletters & Alerts</h2>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          {filterOptions.map((f) => (
            <Button
              key={f}
              variant={filter === f ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(f)}
              className={filter === f ? "bg-primary text-primary-foreground" : ""}
            >
              {f === "all" ? "All" : typeConfig[f as NotificationData["type"]].label}
            </Button>
          ))}
        </div>

        {/* Alert List */}
        <div className="space-y-3">
          {loading ? (
            <div className="py-12 text-center text-muted-foreground animate-pulse">Loading notifications...</div>
          ) : filtered.map((alert) => {
            const config = typeConfig[alert.type] || typeConfig.system;
            return (
              <Card key={alert._id} className={cn(!alert.isRead && "border-primary/30 bg-primary/5")}>
                <CardContent className="flex items-start gap-4 p-4">
                  <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg", config.color)}>
                    {config.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <p className={cn("text-sm", !alert.isRead ? "font-semibold" : "font-medium")}>{alert.title}</p>
                        {!alert.isRead && <div className="h-2 w-2 shrink-0 rounded-full bg-primary" />}
                      </div>
                      <div className="flex items-center gap-1">
                        {!alert.isRead && (
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-primary" onClick={() => markAsRead(alert._id)}>
                            <CheckCircle2 className="h-4 w-4" />
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => deleteNotification(alert._id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{alert.message}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-[10px] uppercase tracking-wider">{config.label}</Badge>
                        <span className="text-[10px] text-muted-foreground">{new Date(alert.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
          {!loading && filtered.length === 0 && (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Bell className="mb-3 h-10 w-10 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No alerts in this category</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Alerts;
