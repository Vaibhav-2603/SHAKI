import { createPaymentOrder, verifyPayment, paymentsConfig } from "./api";

let scriptPromise = null;

export function loadRazorpayScript() {
  if (window.Razorpay) return Promise.resolve(true);
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => resolve(true);
    s.onerror = () => reject(new Error("Razorpay script failed to load"));
    document.body.appendChild(s);
  });
  return scriptPromise;
}

// Opens the full Razorpay checkout for a given purpose (wallet | ride).
// Returns the verified response from our backend on success, throws on cancel/failure.
export async function openRazorpay({
  amount,       // rupees (whole INR)
  purpose,      // "wallet" | "ride"
  user_id,
  ride_id,
  email,
  phone,
  name,
  description,
}) {
  await loadRazorpayScript();
  const cfg = await paymentsConfig();
  if (!cfg.enabled) throw new Error("Razorpay not configured on server");

  const order = await createPaymentOrder({ amount, purpose, user_id, ride_id, email, phone });

  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay({
      key: order.key_id,
      amount: order.amount_paise,
      currency: order.currency,
      order_id: order.order_id,
      name: "SHAKI",
      description: description || (purpose === "wallet" ? "Wallet top-up" : "Ride fare"),
      image: "/favicon.ico",
      theme: { color: "#E25E3E", backdrop_color: "#0A1128" },
      prefill: { name: name || "", email: email || "", contact: (phone || "").replace("+", "") },
      modal: {
        ondismiss: () => reject(new Error("cancelled")),
      },
      handler: async (rp) => {
        try {
          const verified = await verifyPayment({
            razorpay_order_id: rp.razorpay_order_id,
            razorpay_payment_id: rp.razorpay_payment_id,
            razorpay_signature: rp.razorpay_signature,
          });
          resolve(verified);
        } catch (e) { reject(e); }
      },
    });
    rzp.on("payment.failed", (resp) => reject(new Error(resp?.error?.description || "Payment failed")));
    rzp.open();
  });
}
