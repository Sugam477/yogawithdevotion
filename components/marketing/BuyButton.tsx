"use client";

import { LoaderCircle, ShoppingBag } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { startCheckoutAction } from "@/lib/checkout-actions";
import type { CheckoutProductType } from "@/lib/validations/checkout";

const RAZORPAY_CHECKOUT_SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";

type RazorpayCheckoutOptions = {
  key: string;
  order_id: string;
  amount: number;
  currency: "INR";
  name: string;
  description: string;
  prefill: { name: string; email: string };
  theme: { color: string };
  handler: () => void;
  modal: { ondismiss: () => void };
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => { open: () => void };
  }
}

/** Loads Razorpay's script once, on the first click — never on page load. */
function loadRazorpayCheckout(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = RAZORPAY_CHECKOUT_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Razorpay Checkout failed to load"));
    document.body.appendChild(script);
  });
}

type BuyButtonProps = {
  productType: CheckoutProductType;
  productId: string;
  label: string;
};

/**
 * Opens Razorpay Checkout for one product. Paying here grants nothing by itself:
 * the buyer goes to an order page that waits for Razorpay's webhook to confirm.
 */
export function BuyButton({ productType, productId, label }: BuyButtonProps) {
  const router = useRouter();
  const currentPath = usePathname();
  const [isWorking, setIsWorking] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleClick() {
    setIsWorking(true);
    setErrorMessage(null);

    const checkout = await startCheckoutAction({ productType, productId });
    if (checkout.status === "sign-in-required") {
      router.push(`/sign-in?callbackUrl=${encodeURIComponent(currentPath)}`);
      return;
    }
    if (checkout.status === "already-owned") {
      router.push(checkout.href);
      return;
    }
    if (checkout.status === "unavailable") {
      setErrorMessage(checkout.message);
      setIsWorking(false);
      return;
    }

    try {
      await loadRazorpayCheckout();
    } catch {
      setErrorMessage("The payment window couldn't load. Check your connection and try again.");
      setIsWorking(false);
      return;
    }
    if (!window.Razorpay) return;

    const brandColor = getComputedStyle(document.documentElement).getPropertyValue("--saffron").trim();
    new window.Razorpay({
      key: checkout.razorpayKeyId,
      order_id: checkout.razorpayOrderId,
      amount: checkout.amountInPaise,
      currency: "INR",
      name: "YogaWithDevotion",
      description: checkout.productTitle,
      prefill: checkout.buyer,
      theme: { color: brandColor },
      handler: () => router.push(`/my-practice/orders/${checkout.checkoutOrderId}`),
      modal: { ondismiss: () => setIsWorking(false) },
    }).open();
  }

  return (
    <div>
      <Button onClick={handleClick} disabled={isWorking} className="w-full">
        {isWorking ? (
          <LoaderCircle size={18} className="animate-spin" aria-hidden />
        ) : (
          <ShoppingBag size={18} aria-hidden />
        )}
        {label}
      </Button>
      <p aria-live="polite" className="mt-2 text-sm text-danger">
        {errorMessage}
      </p>
    </div>
  );
}
