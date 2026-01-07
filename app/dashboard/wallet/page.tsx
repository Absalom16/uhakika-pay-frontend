"use client";

import type React from "react";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  WalletIcon,
  ArrowUpRight,
  ArrowDownLeft,
  Download,
  Loader2,
} from "lucide-react";
import { walletApi, type Transaction } from "@/lib/api/wallet";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function WalletPage() {
  const { toast } = useToast();
  const [balance, setBalance] = useState<number | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [depositOpen, setDepositOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [depositLoading, setDepositLoading] = useState(false);
  const [withdrawLoading, setWithdrawLoading] = useState(false);

  const [depositForm, setDepositForm] = useState({
    amount: "",
    payment_method: "card" as "card" | "bank_transfer",
    card_number: "",
    card_last4: "",
  });

  const [withdrawForm, setWithdrawForm] = useState({
    amount: "",
    bank_name: "",
    account_number: "",
    routing_number: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [balanceData, transactionsData] = await Promise.all([
        walletApi.getBalance(),
        walletApi.getTransactions({ per_page: 10 }),
      ]);

      console.log("Balance data:", balanceData);
      console.log("Transactions data:", transactionsData);

      setBalance(balanceData.balance);
      setTransactions(transactionsData.transactions || []);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load wallet data",
        variant: "destructive",
      });
      setBalance(0);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDepositLoading(true);

    try {
      await walletApi.deposit({
        amount: Number.parseFloat(depositForm.amount),
        payment_method: depositForm.payment_method,
        payment_reference: `ch_${Date.now()}`,
        metadata: {
          card_last4: depositForm.card_last4,
          card_brand: "visa",
        },
      });

      toast({
        title: "Deposit successful",
        description: `$${depositForm.amount} has been added to your wallet`,
      });

      setDepositOpen(false);
      setDepositForm({
        amount: "",
        payment_method: "card",
        card_number: "",
        card_last4: "",
      });
      fetchData();
    } catch (error) {
      toast({
        title: "Deposit failed",
        description: "Please try again",
        variant: "destructive",
      });
    } finally {
      setDepositLoading(false);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setWithdrawLoading(true);

    try {
      await walletApi.withdraw({
        amount: Number.parseFloat(withdrawForm.amount),
        payment_method: "bank_transfer",
        account_details: {
          bank_name: withdrawForm.bank_name,
          account_number: withdrawForm.account_number,
          routing_number: withdrawForm.routing_number,
        },
      });

      toast({
        title: "Withdrawal submitted",
        description: "Your withdrawal request is being processed",
      });

      setWithdrawOpen(false);
      setWithdrawForm({
        amount: "",
        bank_name: "",
        account_number: "",
        routing_number: "",
      });
      fetchData();
    } catch (error) {
      toast({
        title: "Withdrawal failed",
        description: "Please try again",
        variant: "destructive",
      });
    } finally {
      setWithdrawLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<
      string,
      "default" | "secondary" | "destructive" | "outline"
    > = {
      completed: "default",
      pending: "secondary",
      failed: "destructive",
      cancelled: "outline",
    };
    return <Badge variant={variants[status] || "outline"}>{status}</Badge>;
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Wallet</h1>
        <p className="text-muted-foreground">
          Manage your funds and transactions
        </p>
      </div>

      {/* Balance Card */}
      <Card className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <WalletIcon className="h-5 w-5" />
            Available Balance
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-12 w-48 bg-primary-foreground/20" />
          ) : (
            <div className="text-4xl font-bold mb-6">
              ${(balance ?? 0).toFixed(2)}
            </div>
          )}
          <div className="flex gap-3">
            <Dialog open={depositOpen} onOpenChange={setDepositOpen}>
              <DialogTrigger asChild>
                <Button variant="secondary" className="gap-2">
                  <ArrowDownLeft className="h-4 w-4" />
                  Deposit
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Deposit Funds</DialogTitle>
                  <DialogDescription>
                    Add funds to your wallet using card or bank transfer
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleDeposit} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Amount</Label>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={depositForm.amount}
                      onChange={(e) =>
                        setDepositForm({
                          ...depositForm,
                          amount: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Payment Method</Label>
                    <Select
                      value={depositForm.payment_method}
                      onValueChange={(value) =>
                        setDepositForm({
                          ...depositForm,
                          payment_method: value as "card" | "bank_transfer",
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="card">Credit/Debit Card</SelectItem>
                        <SelectItem value="bank_transfer">
                          Bank Transfer
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {depositForm.payment_method === "card" && (
                    <>
                      <div className="space-y-2">
                        <Label>Card Number</Label>
                        <Input
                          placeholder="4242 4242 4242 4242"
                          value={depositForm.card_number}
                          onChange={(e) => {
                            const value = e.target.value;
                            setDepositForm({
                              ...depositForm,
                              card_number: value,
                              card_last4: value.slice(-4),
                            });
                          }}
                          required
                        />
                      </div>
                    </>
                  )}
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={depositLoading}
                  >
                    {depositLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Deposit Funds"
                    )}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
              <DialogTrigger asChild>
                <Button variant="secondary" className="gap-2">
                  <ArrowUpRight className="h-4 w-4" />
                  Withdraw
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Withdraw Funds</DialogTitle>
                  <DialogDescription>
                    Transfer funds to your bank account
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleWithdraw} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Amount</Label>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      max={balance ?? 0}
                      value={withdrawForm.amount}
                      onChange={(e) =>
                        setWithdrawForm({
                          ...withdrawForm,
                          amount: e.target.value,
                        })
                      }
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      Available: ${(balance ?? 0).toFixed(2)}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label>Bank Name</Label>
                    <Input
                      placeholder="Chase Bank"
                      value={withdrawForm.bank_name}
                      onChange={(e) =>
                        setWithdrawForm({
                          ...withdrawForm,
                          bank_name: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Account Number</Label>
                    <Input
                      placeholder="****1234"
                      value={withdrawForm.account_number}
                      onChange={(e) =>
                        setWithdrawForm({
                          ...withdrawForm,
                          account_number: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Routing Number</Label>
                    <Input
                      placeholder="*****6789"
                      value={withdrawForm.routing_number}
                      onChange={(e) =>
                        setWithdrawForm({
                          ...withdrawForm,
                          routing_number: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={withdrawLoading}
                  >
                    {withdrawLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Submit Withdrawal"
                    )}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Transaction History */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Transaction History</CardTitle>
            <CardDescription>View all your wallet transactions</CardDescription>
          </div>
          <Button variant="outline" size="sm" className="gap-2 bg-transparent">
            <Download className="h-4 w-4" />
            Export
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : (transactions?.length ?? 0) === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No transactions yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((txn) => (
                <div
                  key={txn.transaction_id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-10 w-10 rounded-full flex items-center justify-center ${
                        txn.transaction_type === "deposit"
                          ? "bg-success/10"
                          : "bg-destructive/10"
                      }`}
                    >
                      {txn.transaction_type === "deposit" ? (
                        <ArrowDownLeft className="h-5 w-5 text-success" />
                      ) : (
                        <ArrowUpRight className="h-5 w-5 text-destructive" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium capitalize">
                        {txn.transaction_type.replace("_", " ")}
                      </p>
                      <p className="text-sm text-muted-foreground font-mono">
                        {txn.transaction_id}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      {txn.transaction_type === "deposit" ? "+" : "-"}$
                      {Math.abs(txn.amount ?? 0).toFixed(2)}
                    </p>
                    <div className="flex items-center gap-2 justify-end">
                      {getStatusBadge(txn.status)}
                      <span className="text-xs text-muted-foreground">
                        {new Date(txn.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
