"use client"

import type React from "react"
import { Suspense, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react"
import { escrowApi } from "@/lib/api/escrow"
import { useToast } from "@/hooks/use-toast"

function CreateDisputeForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()

  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    escrow_id: searchParams.get("escrow_id") || "",
    reason: "",
    description: "",
  })

  const reasons = [
    { value: "goods_not_received", label: "Goods Not Received" },
    { value: "damaged_goods", label: "Goods Arrived Damaged" },
    { value: "not_as_described", label: "Not as Described" },
    { value: "seller_unresponsive", label: "Seller Unresponsive" },
    { value: "other", label: "Other" },
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await escrowApi.raiseDispute(formData.escrow_id, {
        reason: formData.reason,
        description: formData.description,
      })

      toast({
        title: "Dispute raised successfully",
        description: `Dispute ID: ${response.dispute_id}`,
      })

      router.push("/dashboard/disputes")
    } catch (error: any) {
      toast({
        title: "Failed to raise dispute",
        description: error.response?.data?.error || "Please try again",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>Dispute Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="escrow_id">Escrow ID</Label>
            <Input
              id="escrow_id"
              placeholder="ESC7F3A9B2C"
              value={formData.escrow_id}
              onChange={(e) => setFormData({ ...formData, escrow_id: e.target.value })}
              required
            />
            <p className="text-xs text-muted-foreground">Enter the escrow ID you want to dispute</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Reason for Dispute</Label>
            <Select value={formData.reason} onValueChange={(value) => setFormData({ ...formData, reason: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select a reason" />
              </SelectTrigger>
              <SelectContent>
                {reasons.map((reason) => (
                  <SelectItem key={reason.value} value={reason.value}>
                    {reason.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Detailed Description</Label>
            <Textarea
              id="description"
              placeholder="Provide as much detail as possible about the issue. Include dates, communications, and any relevant information..."
              rows={8}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            />
            <p className="text-xs text-muted-foreground">
              Provide detailed information to help us resolve this quickly
            </p>
          </div>

          <div className="bg-muted/50 p-4 rounded-lg space-y-2 text-sm">
            <p className="font-medium">What happens next?</p>
            <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
              <li>Your dispute will be reviewed by our admin team</li>
              <li>Both parties may be contacted for additional information</li>
              <li>A decision will be made within 3-5 business days</li>
              <li>You'll be notified of the resolution via email</li>
            </ol>
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Dispute"
            )}
          </Button>
        </CardContent>
      </Card>
    </form>
  )
}

export default function CreateDisputePage() {
  const router = useRouter()

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Raise Dispute</h1>
          <p className="text-muted-foreground">File a dispute for an escrow transaction</p>
        </div>
      </div>

      <Card className="border-destructive/50 bg-destructive/5">
        <CardHeader>
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-destructive mt-0.5" />
            <div>
              <CardTitle className="text-lg">Important Information</CardTitle>
              <CardDescription className="mt-2">
                Disputes should only be raised for legitimate issues. False or frivolous disputes may result in account
                suspension. Our admin team will review all evidence and make a fair decision.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Suspense fallback={<div className="h-96 bg-accent animate-pulse rounded-lg" />}>
        <CreateDisputeForm />
      </Suspense>
    </div>
  )
}
