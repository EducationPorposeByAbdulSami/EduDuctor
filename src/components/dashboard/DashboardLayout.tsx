import { ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  GraduationCap, LayoutDashboard, User, Bell, BookOpen,
  LogOut, Menu, X, Building2, Award, Shield, FileText, Users,
  CreditCard, ClipboardList, Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth, UserRole } from "@/contexts/AuthContext";
import { useState } from "react";
import { cn } from "@/lib/utils";

const getNavItems = (role: UserRole) => {
  const baseItems = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  ];

  switch (role) {
    case "student":
      return [
        ...baseItems,
        { to: "/dashboard/profile", label: "Profile", icon: User },
        { to: "/dashboard/applications", label: "Applications", icon: ClipboardList },
        { to: "/dashboard/subscription", label: "Subscription", icon: CreditCard },
        { to: "/dashboard/visa-hub", label: "Visa & Doc Guide", icon: Globe },
        { to: "/dashboard/alerts", label: "Alerts", icon: Bell },
        { to: "/programs", label: "Programs", icon: BookOpen },
      ];
    case "university":
      return [
        ...baseItems,
        { to: "/dashboard/programs", label: "Programs", icon: BookOpen },
        { to: "/dashboard/applications", label: "Applications", icon: FileText },
        { to: "/dashboard/profile", label: "Profile", icon: User },
      ];
    case "scholarship_org":
      return [
        ...baseItems,
        { to: "/dashboard/scholarships", label: "Scholarships", icon: Award },
        { to: "/dashboard/applications", label: "Applications", icon: FileText },
        { to: "/dashboard/profile", label: "Profile", icon: User },
      ];
    case "admin":
      return [
        ...baseItems,
        { to: "/dashboard/users", label: "Users", icon: Users },
        { to: "/dashboard/institutions", label: "Institutions", icon: Building2 },
        { to: "/dashboard/subscriptions", label: "Subscriptions", icon: Shield },
        { to: "/dashboard/blogs", label: "Visa & Doc Guide", icon: FileText },
      ];
    default:
      return baseItems;
  }
};

import AIChatbot from "./AIChatbot";

const DashboardLayout = ({ children }: { children: ReactNode }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const navItems = getNavItems(user?.role || "student");

  return (
    <div className="flex min-h-screen bg-background">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-foreground/20 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r bg-card transition-transform md:static md:translate-x-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex h-16 items-center justify-between border-b px-4">
          <Link to="/" className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-primary" />
            <span className="font-display text-lg font-bold">EduDuctor</span>
          </Link>
          <button className="md:hidden" onClick={() => setSidebarOpen(false)}>
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                location.pathname === item.to
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="border-t p-3">
          <div className="mb-3 flex items-center gap-3 rounded-lg px-3 py-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              {user?.avatar || user?.name?.charAt(0) || "U"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{user?.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" className="w-full justify-start text-muted-foreground" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" /> Sign out
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center gap-4 border-b bg-card px-4 md:px-6">
          <button className="md:hidden" onClick={() => setSidebarOpen(true)}>
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="font-display text-lg font-semibold">
            {navItems.find((n) => n.to === location.pathname)?.label || "Dashboard"}
          </h1>
        </header>
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>

      {/* AI Chatbot for Pro Students */}
      <AIChatbot />
    </div>
  );
};

export default DashboardLayout;
