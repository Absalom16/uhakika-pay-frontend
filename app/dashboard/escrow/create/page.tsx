"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowRight, Loader2, Calculator } from "lucide-react"
import { escrowApi } from "@/lib/api/escrow"
import { useToast } from "@/hooks/use-toast"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function CreateEscrowPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [feeCalculation, setFeeCalculation] = useState<{ fee: number; total: number } | null>(null)

  const [formData, setFormData] = useState({
    seller_username: "",
    amount: "",
    description: "",
    terms: "",
    expected_delivery_date: "",
  })

  const calculateFee = async () => {
    if (!formData.amount) return
    try {
      const result = await escrowApi.calculateFee(Number.parseFloat(formData.amount))
      setFeeCalculation(result)
    } catch (error) {
      console.error("Fee calculation failed:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await escrowApi.create({
        ...formData,
        amount: Number.parseFloat(formData.amount),
      })

      toast({
        title: "Escrow created successfully",
        description: `Escrow ID: ${response.escrow_id}`,
      })

      router.push(`/dashboard/escrows/${response.escrow_id}`)
    } catch (error: any) {
      toast({
        title: "Failed to create escrow",
        description: error.response?.data?.error || "Please try again",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Create Escrow Agreement</h1>
        <p className="text-muted-foreground">Set up a secure escrow for your transaction</p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center gap-2">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center flex-1">
            <div
              className={`h-10 w-10 rounded-full flex items-center justify-center font-semibold ${
                step >= s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}
            >
              {s}
            </div>
            {s < 3 && <div className={`flex-1 h-1 mx-2 ${step > s ? "bg-primary" : "bg-muted"}`} />}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        {/* Step 1: Seller Selection */}
        {step === 1 && (
          <Card>
            <CardHeader>
              <CardTitle>Step 1: Select Seller</CardTitle>
              <CardDescription>Enter the seller's username</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="seller_username">Seller Username</Label>
                <Input
                  id="seller_username"
                  placeholder="seller_username"
                  value={formData.seller_username}
                  onChange={(e) => setFormData({ ...formData, seller_username: e.target.value })}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Enter the exact username of the seller you want to transact with
                </p>
              </div>
              <Button type="button" onClick={() => setStep(2)} className="w-full gap-2">
                Continue
                <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Transaction Details */}
        {step === 2 && (
          <Card>
            <CardHeader>
              <CardTitle>Step 2: Transaction Details</CardTitle>
              <CardDescription>Provide details about the goods and terms</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (USD)</Label>
                <div className="relative">
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={(e) => {
                      setFormData({ ...formData, amount: e.target.value })
                      setFeeCalculation(null)
                    }}
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-1 top-1 gap-2"
                    onClick={calculateFee}
                  >
                    <Calculator className="h-4 w-4" />
                    Calculate Fee
                  </Button>
                </div>
              </div>

              {feeCalculation && (
                <Alert>
                  <AlertDescription>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>Item Amount:</span>
                        <span className="font-semibold">${formData.amount}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>Escrow Fee:</span>
                        <span>${feeCalculation.fee.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between border-t pt-1 font-bold">
                        <span>Total:</span>
                        <span>${feeCalculation.total.toFixed(2)}</span>
                      </div>
                    </div>
                  </AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="MacBook Pro 2023, 16-inch, 16GB RAM, 512GB SSD"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="terms">Terms & Conditions</Label>
                <Textarea
                  id="terms"
                  placeholder="30-day return policy, free shipping included"
                  value={formData.terms}
                  onChange={(e) => setFormData({ ...formData, terms: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="expected_delivery_date">Expected Delivery Date</Label>
                <Input
                  id="expected_delivery_date"
                  type="date"
                  value={formData.expected_delivery_date}
                  onChange={(e) => setFormData({ ...formData, expected_delivery_date: e.target.value })}
                  required
                />
              </div>

              <div className="flex gap-3">
                <Button type="button" variant="outline" onClick={() => setStep(1)} className="flex-1 bg-transparent">
                  Back
                </Button>
                <Button type="button" onClick={() => setStep(3)} className="flex-1 gap-2">
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Review & Confirm */}
        {step === 3 && (
          <Card>
            <CardHeader>
              <CardTitle>Step 3: Review & Confirm</CardTitle>
              <CardDescription>Review the escrow details before creating</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">Seller:</span>
                  <span className="font-medium">{formData.seller_username}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">Amount:</span>
                  <span className="font-medium">${formData.amount}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">Description:</span>
                  <span className="font-medium text-right">{formData.description}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">Expected Delivery:</span>
                  <span className="font-medium">{formData.expected_delivery_date}</span>
                </div>
              </div>

              <Alert>
                <AlertDescription>
                  <p className="font-medium mb-2">How it works:</p>
                  <ol className="text-sm space-y-1 list-decimal list-inside">
                    <li>Funds will be locked in escrow</li>
                    <li>Seller ships the goods</li>
                    <li>You confirm receipt</li>
                    <li>Funds are released to seller</li>
                  </ol>
                </AlertDescription>
              </Alert>

              <div className="flex gap-3">
                <Button type="button" variant="outline" onClick={() => setStep(2)} className="flex-1 bg-transparent">
                  Back
                </Button>
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Escrow"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </form>
    </div>
  )
}
