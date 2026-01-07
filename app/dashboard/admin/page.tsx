"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Users,
  DollarSign,
  FileText,
  AlertTriangle,
  TrendingUp,
  ArrowUpRight,
  CheckCircle,
  Package,
  Clock,
  AlertCircle,
} from "lucide-react";
import { adminApi, type AdminStats } from "@/lib/api/admin";
import { dashboardApi } from "@/lib/api/dashboard";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store/auth-store";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";

export default function AdminDashboardPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.user_type !== "admin") {
      router.push("/dashboard");
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        const [statsData, activityData] = await Promise.all([
          adminApi.getStats(),
          dashboardApi.getActivity(),
        ]);

        setStats(statsData.stats);
        setActivities(activityData.activities || []);
      } catch (error) {
        console.error("Failed to fetch admin dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, router]);

  if (user?.user_type !== "admin") return null;

  const statCards = [
    {
      title: "Total Users",
      value: stats?.total_users || 0,
      icon: Users,
      color: "text-primary",
      description: `${stats?.total_buyers || 0} buyers, ${
        stats?.total_sellers || 0
      } sellers`,
    },
    {
      title: "Active Escrows",
      value: stats?.active_escrows || 0,
      icon: FileText,
      color: "text-warning",
      description: "Currently in progress",
    },
    {
      title: "Total Volume",
      value: `$${(stats?.total_volume || 0).toLocaleString()}`,
      icon: DollarSign,
      color: "text-success",
      description: "All-time transaction volume",
    },
    {
      title: "Pending Issues",
      value: (stats?.recent_disputes || 0) + (stats?.pending_withdrawals || 0),
      icon: AlertTriangle,
      color: "text-destructive",
      description: `${stats?.recent_disputes || 0} disputes, ${
        stats?.pending_withdrawals || 0
      } withdrawals`,
    },
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "user":
        return <Users className="h-5 w-5 text-primary" />;
      case "escrow":
        return <Package className="h-5 w-5 text-amber-500" />;
      case "dispute":
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      case "transaction":
        return <ArrowUpRight className="h-5 w-5 text-green-500" />;
      default:
        return <Clock className="h-5 w-5 text-muted-foreground" />;
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Monitor and manage the entire platform
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {stat.description}
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/dashboard/admin/users">
          <Button
            variant="outline"
            className="w-full h-auto flex-col items-start p-4 bg-transparent"
          >
            <Users className="h-6 w-6 mb-2" />
            <span className="font-semibold">Manage Users</span>
            <span className="text-xs text-muted-foreground">
              View and control user accounts
            </span>
          </Button>
        </Link>
        <Link href="/dashboard/admin/transactions">
          <Button
            variant="outline"
            className="w-full h-auto flex-col items-start p-4 bg-transparent"
          >
            <TrendingUp className="h-6 w-6 mb-2" />
            <span className="font-semibold">Transactions</span>
            <span className="text-xs text-muted-foreground">
              Monitor all transactions
            </span>
          </Button>
        </Link>
        <Link href="/dashboard/admin/withdrawals">
          <Button
            variant="outline"
            className="w-full h-auto flex-col items-start p-4 bg-transparent"
          >
            <ArrowUpRight className="h-6 w-6 mb-2" />
            <span className="font-semibold">Withdrawals</span>
            <span className="text-xs text-muted-foreground">
              Approve pending withdrawals
            </span>
          </Button>
        </Link>
        <Link href="/dashboard/admin/disputes">
          <Button
            variant="outline"
            className="w-full h-auto flex-col items-start p-4 bg-transparent"
          >
            <AlertTriangle className="h-6 w-6 mb-2" />
            <span className="font-semibold">Disputes</span>
            <span className="text-xs text-muted-foreground">
              Resolve open disputes
            </span>
          </Button>
        </Link>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Activity</CardTitle>
            <Link href="/dashboard/admin/activity">
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {loading ? (
              Array(3)
                .fill(0)
                .map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between py-3"
                  >
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div>
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-24 mt-2" />
                      </div>
                    </div>
                    <div className="text-right">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-3 w-16 mt-2" />
                    </div>
                  </div>
                ))
            ) : activities.length > 0 ? (
              activities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-center justify-between py-3 border-b last:border-0 hover:bg-gray-50 rounded-lg px-2 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div>
                      <p className="font-medium">{activity.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {activity.description}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    {activity.amount !== undefined && (
                      <p className="font-semibold">
                        ${activity.amount.toFixed(2)}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(activity.timestamp), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                  <Clock className="h-6 w-6 text-gray-400" />
                </div>
                <p className="text-gray-500">No recent activity</p>
                <p className="text-sm text-gray-400 mt-1">
                  Activities will appear here once events happen on the platform
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
