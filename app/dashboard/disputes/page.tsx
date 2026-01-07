"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Plus, Filter, Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthStore } from "@/lib/store/auth-store";
import { disputeApi } from "@/lib/api/disputes";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function DisputesPage() {
  const user = useAuthStore((state) => state.user);
  const [disputes, setDisputes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalDisputes, setTotalDisputes] = useState(0);
  const [filters, setFilters] = useState({
    status: "",
    search: "",
    page: 1,
    perPage: 10,
  });

  // Fetch disputes from API
  useEffect(() => {
    fetchDisputes();
  }, [filters.status, filters.page]);

  const fetchDisputes = async () => {
    try {
      setLoading(true);
      const response = await disputeApi.getUserDisputes({
        page: filters.page,
        per_page: filters.perPage,
        status: filters.status === "all" ? undefined : filters.status,
        search: filters.search || undefined,
      });

      setDisputes(response.disputes);
      setTotalDisputes(response.total);
    } catch (error) {
      console.error("Failed to fetch disputes:", error);
      // Fallback to empty array if API fails
      setDisputes([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusFilter = (status: string) => {
    setFilters((prev) => ({ ...prev, status, page: 1 }));
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }));
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchDisputes();
  };

  const getStatusBadge = (status: string) => {
    const config: Record<string, { variant: any; label: string }> = {
      open: { variant: "destructive", label: "Open" },
      under_review: { variant: "secondary", label: "Under Review" },
      resolved: { variant: "default", label: "Resolved" },
      closed: { variant: "outline", label: "Closed" },
    };
    const { variant, label } = config[status] || {
      variant: "outline",
      label: status,
    };
    return <Badge variant={variant}>{label}</Badge>;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getReasonLabel = (reason: string) => {
    const reasonMap: Record<string, string> = {
      goods_not_received: "Goods Not Received",
      goods_damaged: "Goods Damaged",
      goods_not_as_described: "Goods Not as Described",
      seller_unresponsive: "Seller Unresponsive",
      other: "Other",
    };
    return (
      reasonMap[reason] ||
      reason.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase())
    );
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Disputes</h1>
          <p className="text-muted-foreground">Manage your dispute cases</p>
        </div>
        <Link href="/dashboard/disputes/create">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Raise Dispute
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <form onSubmit={handleSearchSubmit} className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search disputes by ID, reason, or description..."
                  className="pl-10"
                  value={filters.search}
                  onChange={handleSearch}
                />
              </div>
            </form>

            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={filters.status} onValueChange={handleStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="under_review">Under Review</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {disputes.length} of {totalDisputes} disputes
        </p>
        {disputes.length > 0 && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setFilters((prev) => ({ ...prev, page: prev.page - 1 }))
              }
              disabled={filters.page <= 1}
            >
              Previous
            </Button>
            <span className="text-sm">Page {filters.page}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setFilters((prev) => ({ ...prev, page: prev.page + 1 }))
              }
              disabled={disputes.length < filters.perPage}
            >
              Next
            </Button>
          </div>
        )}
      </div>

      {/* Disputes List */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : disputes.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">No disputes found</p>
            <p className="text-sm text-muted-foreground mb-4">
              {filters.status || filters.search
                ? "No disputes match your filters. Try adjusting your search criteria."
                : "You don't have any active disputes. We hope it stays that way!"}
            </p>
            {(filters.status || filters.search) && (
              <Button
                variant="outline"
                onClick={() =>
                  setFilters({ status: "", search: "", page: 1, perPage: 10 })
                }
              >
                Clear Filters
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {disputes.map((dispute) => (
            <Card
              key={dispute.dispute_id}
              className="hover:shadow-md transition-shadow"
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">
                      {dispute.escrow_description ||
                        `Dispute - ${dispute.escrow_id}`}
                    </CardTitle>
                    <CardDescription className="font-mono text-xs mt-1">
                      {dispute.dispute_id}
                    </CardDescription>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {getStatusBadge(dispute.status)}
                    {dispute.raised_by.is_current_user && (
                      <Badge variant="secondary" className="text-xs">
                        You raised this
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">
                      Reason:
                    </span>
                    <span className="text-sm font-medium">
                      {getReasonLabel(dispute.reason)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">
                      Amount:
                    </span>
                    <span className="text-sm font-semibold">
                      ${dispute.escrow_amount.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">
                      Escrow:
                    </span>
                    <span className="text-sm">{dispute.escrow_id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">
                      Counterparty:
                    </span>
                    <span className="text-sm">
                      {dispute.parties.buyer.is_current_user
                        ? dispute.parties.seller.username
                        : dispute.parties.buyer.username}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">
                      Created:
                    </span>
                    <span className="text-sm">
                      {formatDate(dispute.created_at)}
                    </span>
                  </div>
                  {dispute.evidence_count > 0 && (
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">
                        Evidence:
                      </span>
                      <span className="text-sm">
                        {dispute.evidence_count} files
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex gap-2 mt-4">
                  {/* <Link
                    href={`/dashboard/disputes/${dispute.dispute_id}`}
                    className="flex-1"
                  >
                    <Button variant="outline" size="sm" className="w-full">
                      View Details
                    </Button>
                  </Link> */}
                  {dispute.status === "open" &&
                    dispute.raised_by.is_current_user && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                      >
                        Withdraw
                      </Button>
                    )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Info Card */}
      <Card className="bg-muted/50">
        <CardHeader>
          <CardTitle className="text-lg">About Disputes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>Disputes can be raised if:</p>
          <ul className="list-disc list-inside space-y-1 text-muted-foreground">
            <li>Goods were not received as described</li>
            <li>Items arrived damaged or defective</li>
            <li>Seller failed to ship within the agreed timeframe</li>
            <li>Buyer refused to release funds despite proper delivery</li>
          </ul>
          <p className="pt-2">
            <strong>Resolution Time:</strong> Our admin team will review and
            resolve disputes fairly within 3-5 business days.
          </p>
          <p className="pt-1">
            <strong>Evidence Required:</strong> Please provide clear evidence
            (photos, messages, tracking info) when raising a dispute.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
