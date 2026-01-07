"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { adminApi, type WithdrawalRequest } from "@/lib/api/admin";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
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
} from "@/components/ui/alert-dialog";

export default function AdminWithdrawalsPage() {
  const { toast } = useToast();
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchWithdrawals();
  }, []);

  const fetchWithdrawals = async () => {
    try {
      const response = await adminApi.getPendingWithdrawals();
      setWithdrawals(response.withdrawals);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load withdrawals",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (transactionId: string) => {
    setActionLoading(transactionId);
    try {
      await adminApi.approveWithdrawal(transactionId);
      toast({
        title: "Withdrawal approved",
        description: "Funds will be transferred to the user",
      });
      fetchWithdrawals();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to approve withdrawal",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (transactionId: string) => {
    setActionLoading(transactionId);
    try {
      await adminApi.rejectWithdrawal(transactionId);
      toast({
        title: "Withdrawal rejected",
        description: "Funds have been returned to user's wallet",
      });
      fetchWithdrawals();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reject withdrawal",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Withdrawal Management</h1>
        <p className="text-muted-foreground">
          Review and approve pending withdrawal requests
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      ) : withdrawals.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <CheckCircle2 className="h-12 w-12 text-success mb-4" />
            <p className="text-lg font-medium">No pending withdrawals</p>
            <p className="text-sm text-muted-foreground">
              All withdrawal requests have been processed
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {withdrawals.map((withdrawal) => (
            <Card key={withdrawal.transaction_id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">
                      Withdrawal Request
                    </CardTitle>
                    <p className="text-sm text-muted-foreground font-mono mt-1">
                      {withdrawal.transaction_id}
                    </p>
                  </div>
                  <Badge variant="secondary">Pending</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-muted-foreground">User</p>
                      <p className="font-semibold">
                        {withdrawal.user.username}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {withdrawal.user.email}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Amount</p>
                      <p className="text-2xl font-bold">
                        ${withdrawal.amount.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Current Balance
                      </p>
                      <p className="font-medium">
                        ${withdrawal.wallet_balance.toFixed(2)}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Payment Method
                      </p>
                      <p className="font-medium capitalize">
                        {withdrawal.payment_method.replace("_", " ")}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Bank Details
                      </p>
                      {/* <p className="text-sm">{withdrawal.metadata.bank_name}</p> */}
                      {/* <p className="text-sm font-mono">
                        {withdrawal.metadata.account_number}
                      </p> */}
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Requested</p>
                      <p className="text-sm">
                        {new Date(withdrawal.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        className="flex-1 gap-2"
                        disabled={actionLoading === withdrawal.transaction_id}
                      >
                        {actionLoading === withdrawal.transaction_id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <CheckCircle2 className="h-4 w-4" />
                            Approve
                          </>
                        )}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Approve Withdrawal?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will transfer ${withdrawal.amount.toFixed(2)} to{" "}
                          {withdrawal.user.username}'s bank account. This action
                          cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() =>
                            handleApprove(withdrawal.transaction_id)
                          }
                        >
                          Approve Withdrawal
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="destructive"
                        className="flex-1 gap-2"
                        disabled={actionLoading === withdrawal.transaction_id}
                      >
                        {actionLoading === withdrawal.transaction_id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <XCircle className="h-4 w-4" />
                            Reject
                          </>
                        )}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Reject Withdrawal?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will return ${withdrawal.amount.toFixed(2)} to{" "}
                          {withdrawal.user.username}'s wallet. The user will be
                          notified.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() =>
                            handleReject(withdrawal.transaction_id)
                          }
                          className="bg-destructive text-destructive-foreground"
                        >
                          Reject Withdrawal
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
