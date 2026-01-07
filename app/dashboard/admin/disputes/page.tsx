"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react"
import { adminApi } from "@/lib/api/admin"
import { useToast } from "@/hooks/use-toast"
import { Skeleton } from "@/components/ui/skeleton"

export default function AdminDisputesPage() {
  const { toast } = useToast()
  const [disputes, setDisputes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [resolveLoading, setResolveLoading] = useState(false)
  const [selectedDispute, setSelectedDispute] = useState<any>(null)
  const [resolveForm, setResolveForm] = useState({
    resolution: "refund_buyer" as "refund_buyer" | "pay_seller" | "split" | "partial_refund",
    resolution_amount: "",
    admin_notes: "",
  })

  useEffect(() => {
    fetchDisputes()
  }, [])

  const fetchDisputes = async () => {
    try {
      const response = await adminApi.getOpenDisputes()
      setDisputes(response.disputes)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load disputes",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleResolve = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedDispute) return

    setResolveLoading(true)
    try {
      await adminApi.resolveDispute(selectedDispute.dispute_id, {
        ...resolveForm,
        resolution_amount: Number.parseFloat(resolveForm.resolution_amount),
      })

      toast({
        title: "Dispute resolved",
        description: "The dispute has been resolved successfully",
      })

      setSelectedDispute(null)
      setResolveForm({
        resolution: "refund_buyer",
        resolution_amount: "",
        admin_notes: "",
      })
      fetchDisputes()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to resolve dispute",
        variant: "destructive",
      })
    } finally {
      setResolveLoading(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dispute Resolution</h1>
        <p className="text-muted-foreground">Review and resolve open disputes</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      ) : disputes.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <CheckCircle2 className="h-12 w-12 text-success mb-4" />
            <p className="text-lg font-medium">No open disputes</p>
            <p className="text-sm text-muted-foreground">All disputes have been resolved</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {disputes.map((dispute) => (
            <Card key={dispute.dispute_id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-destructive" />
                      Dispute - {dispute.escrow_id}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground font-mono mt-1">{dispute.dispute_id}</p>
                  </div>
                  <Badge variant="destructive">Open</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-muted-foreground">Raised By</p>
                      <p className="font-semibold">{dispute.raised_by.username}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Reason</p>
                      <p className="font-medium capitalize">{dispute.reason.replace("_", " ")}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Description</p>
                      <p className="text-sm">{dispute.description}</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-muted-foreground">Escrow Amount</p>
                      <p className="text-2xl font-bold">${dispute.escrow_amount.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Created</p>
                      <p className="text-sm">{new Date(dispute.created_at).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Days Open</p>
                      <p className="font-medium">{dispute.days_open} days</p>
                    </div>
                  </div>
                </div>

                <Dialog>
                  <DialogTrigger asChild>
                    <Button className="w-full" onClick={() => setSelectedDispute(dispute)}>
                      Resolve Dispute
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Resolve Dispute</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleResolve} className="space-y-4">
                      <div className="space-y-2">
                        <Label>Resolution Type</Label>
                        <Select
                          value={resolveForm.resolution}
                          onValueChange={(value: any) => setResolveForm({ ...resolveForm, resolution: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="refund_buyer">Full Refund to Buyer</SelectItem>
                            <SelectItem value="pay_seller">Pay Seller in Full</SelectItem>
                            <SelectItem value="split">Split 50/50</SelectItem>
                            <SelectItem value="partial_refund">Partial Refund</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>Resolution Amount</Label>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={resolveForm.resolution_amount}
                          onChange={(e) => setResolveForm({ ...resolveForm, resolution_amount: e.target.value })}
                          required
                        />
                        <p className="text-xs text-muted-foreground">
                          Total amount: ${selectedDispute?.escrow_amount.toFixed(2)}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label>Admin Notes</Label>
                        <Textarea
                          placeholder="Explain your decision..."
                          rows={4}
                          value={resolveForm.admin_notes}
                          onChange={(e) => setResolveForm({ ...resolveForm, admin_notes: e.target.value })}
                          required
                        />
                      </div>

                      <Button type="submit" className="w-full" disabled={resolveLoading}>
                        {resolveLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Resolve Dispute"}
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
