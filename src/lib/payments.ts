export const MERCHANT_UPI_ID =
  process.env.NEXT_PUBLIC_MERCHANT_UPI_ID || "7587555558-2@ybl";

export const MERCHANT_UPI_NAME =
  process.env.MERCHANT_UPI_NAME || process.env.NEXT_PUBLIC_STORE_NAME || "SHOE MAFIA";

export function buildUpiPaymentLink(amount: number, note?: string): string {
  const params = new URLSearchParams({
    pa: MERCHANT_UPI_ID,
    pn: MERCHANT_UPI_NAME,
    am: amount.toFixed(2),
    cu: "INR",
  });

  if (note) {
    params.set("tn", note);
  }

  return `upi://pay?${params.toString()}`;
}

export function getUpiPaymentConfig() {
  return {
    upiId: MERCHANT_UPI_ID,
    merchantName: MERCHANT_UPI_NAME,
  };
}
