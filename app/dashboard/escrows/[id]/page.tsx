"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import {
  ArrowLeft,
  Package,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Truck,
  DollarSign,
  Loader2,
  FileText,
} from "lucide-react"
import { escrowApi, type Escrow } from "@/lib/api/escrow"
import { useToast } from "@/hooks/use-toast"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuthStore } from "@/lib/store/auth-store"
import Link from "next/link"

export default function EscrowDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const user = useAuthStore((state) => state.user)

  const [escrow, setEscrow] = useState<Escrow | null>(null)
  const [transactions, setTransactions] = useState<any[]>([])
  const [actions, setActions] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)

  const [shipForm, setShipForm] = useState({
    tracking_number: "",
    carrier: "",
  })

  const [cancelReason, setCancelReason] = useState("")

  useEffect(() => {
    fetchDetails()
  }, [params.id])

  const fetchDetails = async () => {
    try {
      const response = await escrowApi.getDetails(params.id as string)
      setEscrow(response.escrow)
      setTransactions(response.transactions)
      setActions(response.actions)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load escrow details",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleFund = async () => {
    setActionLoading(true)
    try {
      await escrowApi.fund(params.id as string)
      toast({ title: "Escrow funded successfully" })
      fetchDetails()
    } catch (error: any) {
      toast({
        title: "Failed to fund escrow",
        description: error.response?.data?.error,
        variant: "destructive",
      })
    } finally {
      setActionLoading(false)
    }
  }

  const handleShip = async () => {
    setActionLoading(true)
    try {
      await escrowApi.ship(params.id as string, shipForm)
      toast({ title: "Goods marked as shipped" })
      fetchDetails()
    } catch (error: any) {
      toast({
        title: "Failed to mark as shipped",
        description: error.response?.data?.error,
        variant: "destructive",
      })
    } finally {
      setActionLoading(false)
    }
  }

  const handleReceive = async () => {
    setActionLoading(true)
    try {
      await escrowApi.receive(params.id as string)
      toast({ title: "Receipt confirmed", description: "Funds will auto-release in 24 hours" })
      fetchDetails()
    } catch (error: any) {
      toast({
        title: "Failed to confirm receipt",
        description: error.response?.data?.error,
        variant: "destructive",
      })
    } finally {
      setActionLoading(false)
    }
  }

  const handleRelease = async () => {
    setActionLoading(true)
    try {
      await escrowApi.release(params.id as string)
      toast({ title: "Funds released successfully" })
      fetchDetails()
    } catch (error: any) {
      toast({
        title: "Failed to release funds",
        description: error.response?.data?.error,
        variant: "destructive",
      })
    } finally {
      setActionLoading(false)
    }
  }

  const handleCancel = async () => {
    setActionLoading(true)
    try {
      await escrowApi.cancel(params.id as string, cancelReason)
      toast({ title: "Escrow cancelled", description: "Funds have been refunded" })
      fetchDetails()
    } catch (error: any) {
      toast({
        title: "Failed to cancel escrow",
        description: error.response?.data?.error,
        variant: "destructive",
      })
    } finally {
      setActionLoading(false)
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

  const getProgressValue = (status: string) => {
    const values: Record<string, number> = {
      created: 25,
      funded: 50,
      goods_shipped: 75,
      goods_received: 90,
      completed: 100,
    }
    return values[status] || 0
  }

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (!escrow) return null

  const isBuyer = user?.username === escrow.buyer.username

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">Escrow Details</h1>
          <p className="text-muted-foreground font-mono text-sm">{escrow.escrow_id}</p>
        </div>
        {getStatusBadge(escrow.status)}
      </div>

      {/* Progress Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={getProgressValue(escrow.status)} className="mb-4" />
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: "Created", status: "created", icon: FileText },
              { label: "Funded", status: "funded", icon: DollarSign },
              { label: "Shipped", status: "goods_shipped", icon: Truck },
              { label: "Received", status: "goods_received", icon: Package },
              { label: "Completed", status: "completed", icon: CheckCircle2 },
            ].map((step) => {
              const isCompleted = getProgressValue(escrow.status) >= getProgressValue(step.status)
              return (
                <div key={step.status} className="flex flex-col items-center text-center">
                  <div
                    className={`h-12 w-12 rounded-full flex items-center justify-center mb-2 ${
                      isCompleted ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <step.icon className="h-6 w-6" />
                  </div>
                  <p className="text-xs font-medium">{step.label}</p>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Transaction Details */}
        <Card>
          <CardHeader>
            <CardTitle>Transaction Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Amount</span>
              <span className="font-semibold">${escrow.amount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Fee</span>
              <span className="font-medium">${escrow.fee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-2 border-b font-bold">
              <span>Total</span>
              <span>${escrow.total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Description</span>
              <span className="font-medium text-right">{escrow.description}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Expected Delivery</span>
              <span className="font-medium">{new Date(escrow.expected_delivery_date).toLocaleDateString()}</span>
            </div>
            {escrow.tracking_number && (
              <>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">Tracking Number</span>
                  <span className="font-mono text-sm">{escrow.tracking_number}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">Carrier</span>
                  <span className="font-medium">{escrow.carrier}</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Parties */}
        <Card>
          <CardHeader>
            <CardTitle>Parties</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 border rounded-lg">
              <p className="text-xs text-muted-foreground mb-1">Buyer</p>
              <p className="font-semibold">{escrow.buyer.username}</p>
              <p className="text-sm text-muted-foreground">{escrow.buyer.email}</p>
            </div>
            <div className="p-4 border rounded-lg">
              <p className="text-xs text-muted-foreground mb-1">Seller</p>
              <p className="font-semibold">{escrow.seller.username}</p>
              <p className="text-sm text-muted-foreground">{escrow.seller.email}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Terms */}
      <Card>
        <CardHeader>
          <CardTitle>Terms & Conditions</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm">{escrow.terms}</p>
        </CardContent>
      </Card>

      {/* Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {/* Buyer Actions */}
            {isBuyer && escrow.status === "created" && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button disabled={actionLoading}>
                    <DollarSign className="mr-2 h-4 w-4" />
                    Fund Escrow
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Fund Escrow?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will lock ${escrow.total.toFixed(2)} in escrow until you confirm receipt of goods.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleFund}>Fund Escrow</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}

            {isBuyer && escrow.status === "goods_shipped" && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button disabled={actionLoading}>
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Confirm Receipt
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirm Receipt?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Have you received the goods and verified they match the description? Funds will auto-release in 24
                      hours.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleReceive}>Confirm Receipt</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}

            {isBuyer && escrow.status === "goods_received" && actions?.can_release && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button disabled={actionLoading}>
                    <DollarSign className="mr-2 h-4 w-4" />
                    Release Funds
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Release Funds?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will release ${escrow.amount.toFixed(2)} to the seller. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleRelease}>Release Funds</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}

            {/* Seller Actions */}
            {!isBuyer && escrow.status === "funded" && (
              <Dialog>
                <DialogTrigger asChild>
                  <Button disabled={actionLoading}>
                    <Truck className="mr-2 h-4 w-4" />
                    Mark as Shipped
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Mark Goods as Shipped</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Tracking Number</Label>
                      <Input
                        placeholder="1Z999AA10123456784"
                        value={shipForm.tracking_number}
                        onChange={(e) => setShipForm({ ...shipForm, tracking_number: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Carrier</Label>
                      <Input
                        placeholder="UPS, FedEx, DHL, etc."
                        value={shipForm.carrier}
                        onChange={(e) => setShipForm({ ...shipForm, carrier: e.target.value })}
                      />
                    </div>
                    <Button onClick={handleShip} className="w-full" disabled={actionLoading}>
                      {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Mark as Shipped"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            )}

            {/* Cancel & Dispute */}
            {actions?.can_cancel && (
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" disabled={actionLoading} className="bg-transparent">
                    <XCircle className="mr-2 h-4 w-4" />
                    Cancel Escrow
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Cancel Escrow</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Reason for Cancellation</Label>
                      <Textarea
                        placeholder="Explain why you're cancelling..."
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                      />
                    </div>
                    <Button onClick={handleCancel} variant="destructive" className="w-full" disabled={actionLoading}>
                      {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Cancel Escrow"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            )}

            {["funded", "goods_shipped", "goods_received"].includes(escrow.status) && (
              <Link href={`/dashboard/disputes/create?escrow_id=${escrow.escrow_id}`}>
                <Button variant="destructive">
                  <AlertTriangle className="mr-2 h-4 w-4" />
                  Raise Dispute
                </Button>
              </Link>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Transaction History */}
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {transactions.map((txn) => (
              <div key={txn.transaction_id} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium capitalize">{txn.type.replace("_", " ")}</p>
                  <p className="text-sm text-muted-foreground">{txn.notes}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">${txn.amount.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">{new Date(txn.created_at).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
