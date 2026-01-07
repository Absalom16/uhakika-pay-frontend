"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Shield,
  LayoutDashboard,
  Wallet,
  Plus,
  FileText,
  AlertCircle,
  User,
  Settings,
  LogOut,
} from "lucide-react";
import { useAuthStore } from "@/lib/store/auth-store";

const navigation = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    allow: ["buyer", "admin", "seller"],
  },
  {
    name: "Wallet",
    href: "/dashboard/wallet",
    icon: Wallet,
    allow: ["buyer", "seller"],
  },
  {
    name: "Create Escrow",
    href: "/dashboard/escrow/create",
    icon: Plus,
    allow: ["buyer"],
  },
  {
    name: "My Escrows",
    href: "/dashboard/escrows",
    icon: FileText,
    allow: ["buyer", "seller"],
  },
  {
    name: "Disputes",
    href: "/dashboard/disputes",
    icon: AlertCircle,
    allow: ["buyer", "seller"],
  },
  {
    name: "Profile",
    href: "/dashboard/profile",
    icon: User,
    allow: ["buyer", "admin", "seller"],
  },
  {
    name: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
    allow: ["buyer", "admin", "seller"],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, clearAuth } = useAuthStore();

  const handleLogout = () => {
    clearAuth();
    router.push("/auth/login");
  };

  return (
    <div className="flex h-full flex-col bg-card border-r">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 border-b px-6">
        <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
          <Shield className="h-5 w-5 text-primary-foreground" />
        </div>
        <h1 className="text-lg font-bold">Uhakika Pay</h1>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="flex flex-col gap-1">
          {navigation
            .filter((item) => item.allow.includes(user?.user_type))
            .map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(item.href + "/");

              return (
                <Link key={item.name} href={item.href}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    className={cn(
                      "w-full justify-start",
                      isActive &&
                        "bg-primary/10 text-primary hover:bg-primary/15"
                    )}
                  >
                    <item.icon className="mr-3 h-5 w-5" />
                    {item.name}
                  </Button>
                </Link>
              );
            })}

          {/* Admin Panel */}
          {user?.user_type === "admin" && (
            <Link href="/dashboard/admin">
              <Button
                variant={
                  pathname.startsWith("/dashboard/admin")
                    ? "secondary"
                    : "ghost"
                }
                className={cn(
                  "w-full justify-start",
                  pathname.startsWith("/dashboard/admin") &&
                    "bg-primary/10 text-primary hover:bg-primary/15"
                )}
              >
                <Settings className="mr-3 h-5 w-5" />
                Admin Panel
              </Button>
            </Link>
          )}
        </nav>
      </ScrollArea>

      {/* User Info + Logout */}
      <div className="border-t p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-sm font-semibold text-primary">
              {user?.full_name?.charAt(0)?.toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.full_name}</p>
            <p className="text-xs text-muted-foreground truncate">
              {user?.email}
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          className="w-full bg-transparent"
          onClick={handleLogout}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  );
}
