"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Wallet,
  TrendingUp,
  FileText,
  Clock,
  Plus,
  ArrowUpRight,
  CheckCircle,
  Package,
  AlertCircle,
  Calendar,
} from "lucide-react";
import Link from "next/link";
import { walletApi } from "@/lib/api/wallet";
import { dashboardApi } from "@/lib/api/dashboard";
import { useAuthStore } from "@/lib/store/auth-store";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow, format } from "date-fns";

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [activities, setActivities] = useState<any[]>([]);
  const [deadlines, setDeadlines] = useState<any[]>([]);
  const [quickStats, setQuickStats] = useState({
    wallet_balance: 0,
    active_escrows: 0,
    pending_actions: 0,
    total_volume: 0,
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // Fetch all dashboard data in parallel
        const [statsData, activityData, deadlinesData, quickStatsData] =
          await Promise.all([
            dashboardApi.getStats(),
            dashboardApi.getActivity(),
            dashboardApi.getDeadlines(),
            dashboardApi.getQuickStats(),
          ]);

        setStats(statsData);
        setActivities(activityData.activities);
        setDeadlines(deadlinesData.deadlines);
        setQuickStats(quickStatsData);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const dashboardStats = [
    {
      title: "Wallet Balance",
      value: loading ? null : `$${quickStats.wallet_balance.toFixed(2)}`,
      icon: Wallet,
      description: "Available funds",
      color: "text-blue-500",
      bgColor: "bg-blue-50",
    },
    {
      title: "Active Escrows",
      value: loading ? null : quickStats.active_escrows.toString(),
      icon: FileText,
      description: "Currently in progress",
      color: "text-amber-500",
      bgColor: "bg-amber-50",
    },
    {
      title: "Pending Actions",
      value: loading ? null : quickStats.pending_actions.toString(),
      icon: Clock,
      description: "Require your attention",
      color: "text-red-500",
      bgColor: "bg-red-50",
    },
    {
      title: "Total Volume",
      value: loading ? null : `$${quickStats.total_volume.toFixed(2)}`,
      icon: TrendingUp,
      description: "All-time transactions",
      color: "text-emerald-500",
      bgColor: "bg-emerald-50",
    },
  ];

  const getActivityIcon = (type: string, subtype: string) => {
    switch (type) {
      case "transaction":
        switch (subtype) {
          case "deposit":
            return <ArrowUpRight className="h-5 w-5 text-emerald-500" />;
          case "withdrawal":
            return <ArrowUpRight className="h-5 w-5 text-blue-500 rotate-90" />;
          default:
            return <ArrowUpRight className="h-5 w-5 text-primary" />;
        }
      case "escrow":
        return <Package className="h-5 w-5 text-amber-500" />;
      case "dispute":
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <ArrowUpRight className="h-5 w-5 text-primary" />;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return <Badge variant="destructive">High</Badge>;
      case "medium":
        return (
          <Badge
            variant="outline"
            className="border-amber-200 text-amber-700 bg-amber-50"
          >
            Medium
          </Badge>
        );
      case "low":
        return (
          <Badge variant="outline" className="border-gray-200 text-gray-700">
            Low
          </Badge>
        );
      default:
        return <Badge variant="outline">{priority}</Badge>;
    }
  };

  const formatTimeRemaining = (deadline: any) => {
    if (deadline.time_remaining_hours !== undefined) {
      if (deadline.time_remaining_hours < 1) {
        return `${Math.round(deadline.time_remaining_hours * 60)} minutes`;
      }
      return `${Math.round(deadline.time_remaining_hours)} hours`;
    }
    if (deadline.time_remaining_days !== undefined) {
      return `${Math.round(deadline.time_remaining_days)} days`;
    }
    return "";
  };

  return (
    <div className="p-6 space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-3xl font-bold">
          Welcome back, {user?.full_name?.split(" ")[0] || user?.username}
        </h1>
        <p className="text-muted-foreground">
          Here's what's happening with your escrow transactions
        </p>
      </div>

      {/* Quick Actions */}
      {/* <div className="flex gap-3 flex-wrap">
        <Link href="/dashboard/wallet/deposit">
          <Button className="gap-2">
            <Wallet className="h-4 w-4" />
            Deposit Funds
          </Button>
        </Link>
        <Link href="/dashboard/escrow/create">
          <Button variant="outline" className="gap-2">
            <Plus className="h-4 w-4" />
            Create Escrow
          </Button>
        </Link>
      </div> */}

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {dashboardStats.map((stat) => (
          <Card key={stat.title} className="border-0 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div
                className={`h-10 w-10 rounded-full ${stat.bgColor} flex items-center justify-center`}
              >
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                <div className="text-2xl font-bold">{stat.value}</div>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Activity</CardTitle>
            <Link href="/dashboard/activity">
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
                      {getActivityIcon(activity.type, activity.subtype)}
                    </div>
                    <div>
                      <p className="font-medium">{activity.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {activity.description}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      ${activity.amount.toFixed(2)}
                    </p>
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
                  Your activity will appear here once you start using the
                  platform
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Deadlines */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Upcoming Deadlines</CardTitle>
            <Calendar className="h-5 w-5 text-muted-foreground" />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {Array(2)
                .fill(0)
                .map((_, i) => (
                  <Skeleton key={i} className="h-20 w-full rounded-lg" />
                ))}
            </div>
          ) : deadlines.length > 0 ? (
            <div className="space-y-3">
              {deadlines.map((deadline) => (
                <div
                  key={deadline.id}
                  className={`p-4 border rounded-lg ${
                    deadline.action_required
                      ? "border-l-4 border-l-primary"
                      : ""
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold">{deadline.title}</h4>
                        {getPriorityBadge(deadline.priority)}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {deadline.description}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>Escrow: {deadline.escrow_id}</span>
                        <span>•</span>
                        <span>
                          Due:{" "}
                          {format(new Date(deadline.deadline), "MMM d, h:mm a")}
                        </span>
                        <span>•</span>
                        <span
                          className={
                            deadline.priority === "high"
                              ? "text-red-500 font-medium"
                              : ""
                          }
                        >
                          {formatTimeRemaining(deadline)} remaining
                        </span>
                      </div>
                    </div>
                    {deadline.action_required && (
                      <Link href={`/dashboard/escrow/${deadline.escrow_id}`}>
                        <Button size="sm">
                          {deadline.type === "confirm_receipt"
                            ? "Confirm"
                            : "View"}
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="h-12 w-12 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-6 w-6 text-emerald-500" />
              </div>
              <p className="text-gray-500">No upcoming deadlines</p>
              <p className="text-sm text-gray-400 mt-1">
                You're all caught up! Check back later for new tasks.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Additional Stats (Optional) */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Account Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">User Type</span>
                <span className="font-medium capitalize">
                  {stats.user_info.user_type}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">
                  Member Since
                </span>
                <span className="font-medium">
                  {format(new Date(stats.user_info.joined_date), "MMM yyyy")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">
                  Total Transactions
                </span>
                <span className="font-medium">
                  {stats.stats.total_transactions}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Escrow Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Completed</span>
                <span className="font-medium">
                  {stats.stats.completed_escrows}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">
                  Disputes Open
                </span>
                <span className="font-medium">{stats.stats.disputes_open}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">
                  Disputes Resolved
                </span>
                <span className="font-medium">
                  {stats.stats.disputes_resolved}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Performance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">
                  Success Rate
                </span>
                <span className="font-medium text-emerald-600">
                  {stats.stats.completed_escrows > 0
                    ? `${Math.round(
                        (stats.stats.completed_escrows /
                          (stats.stats.completed_escrows +
                            stats.stats.disputes_open)) *
                          100
                      )}%`
                    : "0%"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">
                  Avg Transaction
                </span>
                <span className="font-medium">
                  $
                  {stats.stats.total_transactions > 0
                    ? (
                        stats.stats.total_volume /
                        stats.stats.total_transactions
                      ).toFixed(2)
                    : "0.00"}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
