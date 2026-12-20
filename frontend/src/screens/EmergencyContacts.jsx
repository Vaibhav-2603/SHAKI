import ScreenHeader from "../components/ScreenHeader";
import { CONTACTS } from "../data/mock";
import { Plus, Phone, X } from "@phosphor-icons/react";
import { PrimaryButton } from "../components/PrimaryButton";
import { useState } from "react";
import { toast } from "sonner";
import { TID } from "../lib/testIds";

export default function EmergencyContacts() {
  const [list, setList] = useState(CONTACTS);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", relation: "Family" });

  const add = () => {
    if (!form.name || !form.phone) return toast.error("Name and phone required");
    setList([...list, { id: "c" + Date.now(), ...form }]);
    setShowForm(false);
    setForm({ name: "", phone: "", relation: "Family" });
    toast.success("Contact added");
  };

  return (
    <div className="h-full bg-sand flex flex-col">
      <ScreenHeader title="Trusted contacts" subtitle="They'll receive alerts during SOS" />
      <div className="px-5 flex-1 overflow-y-auto no-scrollbar pb-6">
        <div className="space-y-2">
          {list.map((c) => (
            <div key={c.id} className="rounded-2xl bg-white border border-black/5 shadow-ambient p-4 flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-coral/10 flex items-center justify-center text-coral font-display font-bold">
                {c.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-ink truncate">{c.name}</p>
                <p className="text-xs text-slate2">{c.phone} · {c.relation}</p>
              </div>
              <a href={`tel:${c.phone.replace(/\D/g, "")}`} className="h-9 w-9 rounded-full bg-sand flex items-center justify-center">
                <Phone size={16} weight="duotone" />
              </a>
              <button onClick={() => setList(list.filter((x) => x.id !== c.id))} className="h-9 w-9 rounded-full bg-sand flex items-center justify-center">
                <X size={14} weight="bold" />
              </button>
            </div>
          ))}
        </div>

        {showForm && (
          <div className="mt-4 rounded-2xl bg-white border border-black/5 shadow-ambient p-4 space-y-3">
            <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl bg-sand px-4 py-3 outline-none" />
            <input placeholder="Phone" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl bg-sand px-4 py-3 outline-none" />
            <div className="flex gap-2">
              {["Family", "Friend", "Colleague"].map((r) => (
                <button key={r} onClick={() => setForm({ ...form, relation: r })} className={`flex-1 rounded-full py-2 text-sm font-semibold ${form.relation === r ? "bg-ink text-white" : "bg-sand text-ink"}`}>{r}</button>
              ))}
            </div>
            <PrimaryButton onClick={add}>Save contact</PrimaryButton>
          </div>
        )}

        {!showForm && (
          <button data-testid={TID.addContactBtn + "-new"} onClick={() => setShowForm(true)} className="mt-4 w-full rounded-2xl border-2 border-dashed border-coral/40 p-4 flex items-center justify-center gap-2 text-coral font-semibold">
            <Plus size={16} weight="bold" /> Add a trusted contact
          </button>
        )}
      </div>
    </div>
  );
}
