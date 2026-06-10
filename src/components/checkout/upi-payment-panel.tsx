"use client";

import { Check, Copy, Smartphone } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { buildUpiPaymentLink } from "@/lib/payments";
import { formatCurrency } from "@/lib/utils";

interface UpiPaymentPanelProps {
  upiId: string;
  merchantName: string;
  amount: number;
  orderNumber?: string;
}

export function UpiPaymentPanel({
  upiId,
  merchantName,
  amount,
  orderNumber,
}: UpiPaymentPanelProps) {
  const [copied, setCopied] = useState(false);

  const upiLink = buildUpiPaymentLink(
    amount,
    orderNumber ? `Order ${orderNumber}` : `Payment to ${merchantName}`
  );

  async function copyUpiId() {
    try {
      await navigator.clipboard.writeText(upiId);
      setCopied(true);
      toast.success("UPI ID copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy UPI ID");
    }
  }

  return (
    <div className="rounded-xl border border-primary/20 bg-primary/5 p-5">
      <div className="mb-4 flex items-center gap-2">
        <Smartphone className="h-5 w-5 text-primary" />
        <h3 className="font-bold">Pay via UPI</h3>
      </div>

      <p className="mb-4 text-sm text-muted-foreground">
        Pay {formatCurrency(amount)} to {merchantName} using the UPI ID below.
        Your order will be confirmed after payment verification.
      </p>

      <div className="mb-4 rounded-lg border border-border bg-background p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          UPI ID
        </p>
        <div className="mt-1 flex items-center justify-between gap-3">
          <p className="break-all font-mono text-lg font-bold text-primary">
            {upiId}
          </p>
          <Button type="button" variant="outline" size="sm" onClick={copyUpiId}>
            {copied ? (
              <Check className="h-4 w-4 text-green-600" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <Button asChild className="w-full">
          <a href={upiLink}>Open UPI App</a>
        </Button>
        <Button type="button" variant="outline" className="w-full" onClick={copyUpiId}>
          Copy UPI ID
        </Button>
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        Supported apps: PhonePe, Google Pay, Paytm, BHIM, and other UPI apps.
        Include your order number in the payment note if possible.
      </p>
    </div>
  );
}
