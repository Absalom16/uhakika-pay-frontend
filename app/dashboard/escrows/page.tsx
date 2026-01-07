"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, FileText } from "lucide-react"
import { escrowApi } from "@/lib/api/escrow"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuthStore } from "@/lib/store/auth-store"

export default function EscrowsPage() {
  const user = useAuthStore((state) => state.user)
  const [escrows, setEscrows] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    fetchEscrows()
  }, [filter])

  const fetchEscrows = async () => {
    try {
      const response = await escrowApi.getList({
        status: filter === "all" ? undefined : filter,
      })
      setEscrows(response.escrows)
    } catch (error) {
      console.error("Failed to fetch escrows:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const config: Record<string, { variant: any; label: string }> = {
      created: { variant: "secondary", label: "Created" },
      funded: { variant: "default", label: "Funded" },
      goods_shipped: { variant: "default", label: "Shipped" },
      goods_received: { variant: "default", label: "Received" },
      completed: { variant: "default", label: "Completed" },
      cancelled: { variant: "outline", label: "Cancelled" },
      disputed: { variant: "destructive", label: "Disputed" },
    }
    const { variant, label } = config[status] || { variant: "outline", label: status }
    return <Badge variant={variant}>{label}</Badge>
  }

  const filteredEscrows = escrows.filter(
    (escrow) =>
      escrow.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      escrow.escrow_id.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Escrows</h1>
          <p className="text-muted-foreground">Manage your escrow transactions</p>
        </div>
        <Link href="/dashboard/escrow/create">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Create Escrow
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4 flex-col md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by ID or description..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="created">Created</SelectItem>
                <SelectItem value="funded">Funded</SelectItem>
                <SelectItem value="goods_shipped">Shipped</SelectItem>
                <SelectItem value="goods_received">Received</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="disputed">Disputed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Escrow List */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : filteredEscrows.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">No escrows found</p>
            <p className="text-sm text-muted-foreground mb-4">
              {searchQuery ? "Try adjusting your search" : "Create your first escrow to get started"}
            </p>
            {!searchQuery && (
              <Link href="/dashboard/escrow/create">
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Escrow
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredEscrows.map((escrow) => {
            const isBuyer = user?.username === escrow.buyer
            return (
              <Card key={escrow.escrow_id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{escrow.description}</CardTitle>
                      <CardDescription className="font-mono text-xs mt-1">{escrow.escrow_id}</CardDescription>
                    </div>
                    {getStatusBadge(escrow.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Amount</p>
                      <p className="font-semibold">${escrow.amount.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{isBuyer ? "Seller" : "Buyer"}</p>
                      <p className="font-medium">{isBuyer ? escrow.seller : escrow.buyer}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Created</p>
                      <p className="text-sm">{new Date(escrow.created_at).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Updated</p>
                      <p className="text-sm">{new Date(escrow.updated_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <Link href={`/dashboard/escrows/${escrow.escrow_id}`}>
                    <Button variant="outline" size="sm" className="w-full bg-transparent">
                      View Details
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
