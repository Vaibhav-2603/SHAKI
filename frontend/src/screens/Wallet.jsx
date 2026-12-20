import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import BottomNav from "../components/BottomNav";
import ScreenHeader from "../components/ScreenHeader";
import { useApp } from "../context/AppContext";
import { WALLET_TX } from "../data/mock";
import { Plus, ArrowDown, ArrowUp, X, CreditCard } from "@phosphor-icons/react";
import { PrimaryButton, SecondaryButton } from "../components/PrimaryButton";
import { toast } from "sonner";
import { TID } from "../lib/testIds";
import { openRazorpay } from "../lib/razorpay";
import { getWallet } from "../lib/api";
import { motion, AnimatePresence } from "framer-motion";

const QUICK_AMOUNTS = [100, 500, 1000, 2000];

function fmtWhen(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return "Today, " + d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return d.toLocaleString([], { day: "2-digit", month: "short", hour: "numeric", minute: "2-digit" });
}

export default function Wallet() {
  const { wallet, setWallet, user } = useApp();
  const nav = useNavigate();
  const [showSheet, setShowSheet] = useState(false);
  const [custom, setCustom] = useState("");
  const [loading, setLoading] = useState(false);
  const [serverTx, setServerTx] = useState(null);

  // Sync balance from server on mount
  useEffect(() => {
    getWallet(user.name)
      .then((w) => {
        if (w.balance > 0) setWallet(w.balance);
        setServerTx(w.tx);
      })
      .catch(() => {});
    // eslint-disable-next-line
  }, []);

  const pay = async (amount) => {
    if (amount < 1) return toast.error("Enter a valid amount");
    setLoading(true);
    try {
      const res = await openRazorpay({
        amount,
        purpose: "wallet",
        user_id: user.name,
        name: user.name,
        phone: user.phone,
        description: `Add ₹${amount} to SHAKI Wallet`,
      });
      if (res.success) {
        setWallet(res.new_wallet_balance ?? wallet + amount);
        setShowSheet(false);
        setCustom("");
        // Refresh transactions
        try { const w = await getWallet(user.name); setServerTx(w.tx); } catch {}
        toast.success(`₹${amount} added · Razorpay Ref ${res.razorpay_payment_id || ""}`.slice(0, 80));
      }
    } catch (e) {
      if (e.message !== "cancelled") toast.error(e.message || "Payment failed");
    } finally { setLoading(false); }
  };

  const combinedTx = [
    ...(serverTx || []).map((t, i) => ({
      id: "s" + i,
      label: t.kind === "credit" ? "Wallet top-up · Razorpay" : "Debit",
      amount: t.kind === "credit" ? t.amount : -t.amount,
      date: fmtWhen(t.at),
    })),
    ...WALLET_TX,
  ];

  return (
    <div className="h-full bg-sand flex flex-col">
      <ScreenHeader title="Wallet" subtitle="Manage funds & transactions" />
      <div className="px-5 flex-1 overflow-y-auto no-scrollbar pb-28">
        <div className="rounded-3xl bg-ink text-white p-5 shadow-floating relative overflow-hidden">
          <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-coral/40 blur-2xl" />
          <p className="overline text-coral">Available balance</p>
          <p className="text-5xl font-display font-black mt-1">₹{wallet.toLocaleString()}</p>
          <div className="mt-4 flex gap-2">
            <button
              data-testid={TID.walletAddMoneyBtn}
              onClick={() => setShowSheet(true)}
              className="rounded-full bg-coral text-white px-4 py-2 font-semibold text-sm inline-flex items-center gap-2"
            >
              <Plus size={14} weight="bold" /> Add money
            </button>
            <button onClick={() => toast("Statement downloaded")} className="rounded-full bg-white/10 text-white px-4 py-2 font-semibold text-sm">Statement</button>
          </div>
        </div>

        <p className="overline text-slate2 mt-6 mb-2">Transactions</p>
        <div className="space-y-2">
          {combinedTx.map((t) => (
            <div key={t.id} className="rounded-2xl bg-white border border-black/5 shadow-ambient p-4 flex items-center gap-3">
              <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${t.amount > 0 ? "bg-successGreen/10" : "bg-coral/10"}`}>
                {t.amount > 0 ? <ArrowDown size={18} color="#4A5D23" /> : <ArrowUp size={18} color="#E25E3E" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-ink truncate">{t.label}</p>
                <p className="text-xs text-slate2">{t.date}</p>
              </div>
              <p className={`font-display font-bold ${t.amount > 0 ? "text-successGreen" : "text-ink"}`}>
                {t.amount > 0 ? "+" : ""}₹{Math.abs(t.amount)}
              </p>
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {showSheet && (
          <motion.div
            className="absolute inset-0 z-50 bg-ink/60 backdrop-blur-sm flex items-end"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => !loading && setShowSheet(false)}
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 40 }} animate={{ y: 0 }} exit={{ y: 60 }}
              transition={{ type: "spring", damping: 24 }}
              className="w-full rounded-t-3xl bg-white p-6 shadow-sheet"
            >
              <div className="w-12 h-1.5 rounded-full bg-black/10 mx-auto mb-4" />
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-display font-extrabold text-ink">Add money</h3>
                  <p className="text-sm text-slate2 mt-0.5">Pay via UPI, card or netbanking</p>
                </div>
                <button onClick={() => !loading && setShowSheet(false)} className="h-9 w-9 rounded-full bg-sand flex items-center justify-center">
                  <X size={16} />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-4 gap-2">
                {QUICK_AMOUNTS.map((a) => (
                  <button
                    key={a}
                    data-testid={"add-money-" + a}
                    disabled={loading}
                    onClick={() => pay(a)}
                    className="rounded-2xl bg-sand py-3 font-display font-bold text-ink text-sm hover:bg-coral hover:text-white transition-colors disabled:opacity-40"
                  >
                    ₹{a}
                  </button>
                ))}
              </div>

              <div className="mt-3 rounded-2xl bg-sand p-3 flex items-center gap-2">
                <span className="text-ink font-semibold">₹</span>
                <input
                  data-testid="add-money-custom"
                  inputMode="numeric"
                  placeholder="Custom amount"
                  value={custom}
                  onChange={(e) => setCustom(e.target.value.replace(/\D/g, ""))}
                  className="flex-1 bg-transparent outline-none text-ink placeholder:text-ink/30"
                />
                <button
                  disabled={loading || !custom}
                  onClick={() => pay(parseInt(custom, 10))}
                  className="rounded-full bg-coral text-white px-4 py-1.5 text-sm font-semibold disabled:opacity-40"
                >
                  Pay
                </button>
              </div>

              <p className="mt-4 text-[10px] text-slate2 text-center inline-flex items-center gap-1 justify-center w-full">
                <CreditCard size={12} /> Powered by Razorpay · TEST MODE
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <BottomNav />
    </div>
  );
}
