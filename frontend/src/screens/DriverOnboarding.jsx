import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { IdentificationCard, Camera, UploadSimple, CheckCircle, CircleNotch, ShieldStar, ArrowRight, CaretLeft } from "@phosphor-icons/react";
import ScreenHeader from "../components/ScreenHeader";
import { PrimaryButton, SecondaryButton } from "../components/PrimaryButton";
import { useApp } from "../context/AppContext";
import { submitDriverKyc, getDriverKyc } from "../lib/api";
import { toast } from "sonner";

const DOC_STEPS = [
  { kind: "license", label: "Driver's License", body: "Front photo, all four corners visible", icon: IdentificationCard, capture: false },
  { kind: "rc", label: "Vehicle RC", body: "Registration certificate of your vehicle", icon: IdentificationCard, capture: false },
  { kind: "id", label: "Aadhaar / PAN", body: "Any government-issued photo ID", icon: IdentificationCard, capture: false },
  { kind: "selfie", label: "Live selfie", body: "Face the camera in good light", icon: Camera, capture: "user" },
];

function readFile(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

export default function DriverOnboarding() {
  const nav = useNavigate();
  const { user } = useApp();
  const [step, setStep] = useState(0); // 0 = basics, 1..4 = docs, 5 = review, 6 = verifying, 7 = approved
  const [basics, setBasics] = useState({
    full_name: user?.name || "",
    phone: user?.phone || "",
    vehicle_number: "",
    city: "Bengaluru",
  });
  const [docs, setDocs] = useState({}); // { kind: {data_url, filename} }
  const [driverId, setDriverId] = useState(null);
  const [faceMatch, setFaceMatch] = useState(null);
  const pollRef = useRef(null);

  const basicsValid = basics.full_name.trim() && basics.phone.trim() && basics.vehicle_number.trim().length >= 5;
  const docsValid = DOC_STEPS.every((d) => docs[d.kind]?.data_url);

  const currentDoc = step >= 1 && step <= 4 ? DOC_STEPS[step - 1] : null;

  const handleFile = async (kind, file) => {
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) return toast.error("Image too large (max 6MB)");
    try {
      const data_url = await readFile(file);
      setDocs((d) => ({ ...d, [kind]: { data_url, filename: file.name || kind + ".jpg" } }));
      toast.success(`${kind} uploaded`);
    } catch { toast.error("Could not read image"); }
  };

  const submit = async () => {
    if (!docsValid) return toast.error("Please upload all four documents");
    setStep(6);
    try {
      const res = await submitDriverKyc({
        full_name: basics.full_name,
        phone: basics.phone,
        vehicle_number: basics.vehicle_number,
        city: basics.city,
        docs: DOC_STEPS.map((d) => ({ kind: d.kind, filename: docs[d.kind].filename, data_url: docs[d.kind].data_url })),
      });
      setDriverId(res.id);
      localStorage.setItem("shaki_driver_kyc_id", res.id);
      // Poll status until approved or rejected
      pollRef.current = setInterval(async () => {
        try {
          const status = await getDriverKyc(res.id);
          if (status.face_match) setFaceMatch(status.face_match);
          if (status.status === "approved") {
            clearInterval(pollRef.current);
            setStep(7);
          } else if (status.status === "rejected") {
            clearInterval(pollRef.current);
            toast.error("Face match failed. Please retry with a clearer selfie.");
            setStep(5);
          }
        } catch {}
      }, 2000);
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Verification failed");
      setStep(5);
    }
  };

  useEffect(() => () => pollRef.current && clearInterval(pollRef.current), []);

  const progress = step === 0 ? 0.15 : step <= 4 ? 0.15 + step * 0.15 : step === 5 ? 0.85 : step === 6 ? 0.95 : 1;

  return (
    <div className="h-full bg-sand flex flex-col overflow-hidden">
      <ScreenHeader title="Become a SHAKI driver" subtitle="Woman-first · Verified in under a minute" backTo="/role" />

      {/* Progress rail */}
      <div className="px-5">
        <div className="h-1 rounded-full bg-sandDeep overflow-hidden">
          <motion.div initial={false} animate={{ width: `${progress * 100}%` }} className="h-full bg-coral" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-4 pb-4">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div key="basics" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
              <p className="overline text-coral">Step 1 of 3</p>
              <h1 className="text-2xl font-display font-extrabold text-ink mt-1">Tell us about you</h1>
              <p className="text-sm text-slate2 mt-1">Only women drivers ride under SHAKI Pink. Verification is quick.</p>
              <div className="mt-5 space-y-3">
                <Field label="Full name" value={basics.full_name} onChange={(v) => setBasics({ ...basics, full_name: v })} placeholder="As on your license" testId="kyc-name" />
                <Field label="Phone" value={basics.phone} onChange={(v) => setBasics({ ...basics, phone: v })} placeholder="+91 …" inputMode="tel" testId="kyc-phone" />
                <Field label="Vehicle number" value={basics.vehicle_number} onChange={(v) => setBasics({ ...basics, vehicle_number: v.toUpperCase() })} placeholder="KA 05 MR 2214" testId="kyc-vehicle" />
                <Field label="City" value={basics.city} onChange={(v) => setBasics({ ...basics, city: v })} placeholder="Bengaluru" testId="kyc-city" />
              </div>
              <div className="mt-6">
                <PrimaryButton testId="kyc-basics-next" onClick={() => setStep(1)} disabled={!basicsValid}>
                  Continue to documents
                </PrimaryButton>
              </div>
            </motion.div>
          )}

          {currentDoc && (
            <motion.div key={currentDoc.kind} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
              <p className="overline text-coral">Step 2 of 3 · Document {step} of 4</p>
              <h1 className="text-2xl font-display font-extrabold text-ink mt-1">{currentDoc.label}</h1>
              <p className="text-sm text-slate2 mt-1">{currentDoc.body}</p>
              <DocUploader
                accept="image/*"
                capture={currentDoc.capture}
                existing={docs[currentDoc.kind]?.data_url}
                onFile={(f) => handleFile(currentDoc.kind, f)}
                testId={`kyc-upload-${currentDoc.kind}`}
              />
              <div className="mt-6 flex gap-2">
                <SecondaryButton onClick={() => setStep(step - 1)}>Back</SecondaryButton>
                <PrimaryButton
                  testId={`kyc-next-${currentDoc.kind}`}
                  onClick={() => setStep(step + 1)}
                  disabled={!docs[currentDoc.kind]?.data_url}
                >
                  {step === 4 ? "Review" : "Next"}
                </PrimaryButton>
              </div>
            </motion.div>
          )}

          {step === 5 && (
            <motion.div key="review" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
              <p className="overline text-coral">Step 3 of 3</p>
              <h1 className="text-2xl font-display font-extrabold text-ink mt-1">Review & submit</h1>
              <div className="mt-4 rounded-2xl bg-white border border-black/5 shadow-ambient p-4 space-y-2">
                <ReviewRow k="Name" v={basics.full_name} />
                <ReviewRow k="Phone" v={basics.phone} />
                <ReviewRow k="Vehicle" v={basics.vehicle_number} />
                <ReviewRow k="City" v={basics.city} />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {DOC_STEPS.map((d) => (
                  <div key={d.kind} className="rounded-2xl bg-white border border-black/5 shadow-ambient p-3">
                    <img src={docs[d.kind]?.data_url} alt="" className="w-full h-24 object-cover rounded-lg mb-2" />
                    <p className="text-xs font-semibold text-ink">{d.label}</p>
                    <p className="text-[10px] text-successGreen inline-flex items-center gap-1"><CheckCircle size={10} weight="fill" /> Uploaded</p>
                  </div>
                ))}
              </div>
              <div className="mt-6">
                <PrimaryButton testId="kyc-submit" onClick={submit}>Submit for verification</PrimaryButton>
              </div>
            </motion.div>
          )}

          {step === 6 && (
            <motion.div key="verifying" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center text-center pt-16">
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}>
                <CircleNotch size={48} weight="bold" color="#E25E3E" />
              </motion.div>
              <h2 className="mt-6 text-2xl font-display font-extrabold text-ink">Verifying your documents…</h2>
              <p className="mt-2 text-sm text-slate2 max-w-xs">Running AI face match between your license and selfie, and cross-checking the RC with your vehicle number.</p>
              {faceMatch && (
                <div className="mt-6 w-full rounded-2xl bg-white border border-black/5 shadow-ambient p-4 text-left">
                  <p className="overline text-slate2">AI face-match result</p>
                  <div className="mt-2 flex items-center gap-3">
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center ${faceMatch.same_person ? "bg-successGreen/20" : "bg-coral/20"}`}>
                      <CheckCircle size={20} weight="fill" color={faceMatch.same_person ? "#4A5D23" : "#E25E3E"} />
                    </div>
                    <div className="flex-1">
                      <p className="font-display font-bold text-ink">
                        {faceMatch.same_person ? "Same person" : "Faces differ"} · {faceMatch.confidence}% confidence
                      </p>
                      <p className="text-xs text-slate2">{faceMatch.reason}</p>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {step === 7 && (
            <motion.div key="approved" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center text-center pt-10">
              <div className="h-24 w-24 rounded-full bg-successGreen flex items-center justify-center shadow-floating">
                <CheckCircle size={48} weight="fill" color="#fff" />
              </div>
              <h2 className="mt-6 text-3xl font-display font-extrabold text-ink">You're verified.</h2>
              <p className="mt-2 text-slate2 max-w-xs">Welcome to SHAKI Pink, {basics.full_name.split(" ")[0]}. Go online whenever you're ready to earn safely.</p>
              <div className="mt-8 w-full">
                <PrimaryButton testId="kyc-goto-driver" onClick={() => nav("/driver")}>
                  <span className="inline-flex items-center gap-2">Open driver dashboard <ArrowRight size={16} weight="bold" /></span>
                </PrimaryButton>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, inputMode, testId }) {
  return (
    <div>
      <label className="overline text-slate2">{label}</label>
      <div className="mt-1 rounded-2xl bg-white border border-black/5 px-4 py-3 shadow-ambient">
        <input
          data-testid={testId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          inputMode={inputMode}
          className="w-full outline-none bg-transparent placeholder:text-ink/30 text-ink"
        />
      </div>
    </div>
  );
}

function DocUploader({ accept, capture, existing, onFile, testId }) {
  return (
    <label className="mt-5 block rounded-2xl border-2 border-dashed border-coral/40 bg-white p-4 text-center cursor-pointer">
      <input
        type="file"
        accept={accept}
        capture={capture}
        onChange={(e) => onFile(e.target.files?.[0])}
        className="hidden"
        data-testid={testId}
      />
      {existing ? (
        <div>
          <img src={existing} alt="" className="mx-auto max-h-40 rounded-lg" />
          <p className="mt-2 text-xs text-successGreen font-semibold inline-flex items-center gap-1"><CheckCircle size={12} weight="fill" /> Uploaded — tap to change</p>
        </div>
      ) : (
        <div className="py-6">
          <UploadSimple size={28} weight="duotone" color="#E25E3E" className="mx-auto" />
          <p className="mt-2 font-display font-bold text-ink">Tap to upload</p>
          <p className="text-xs text-slate2">JPG, PNG · Max 6MB</p>
        </div>
      )}
    </label>
  );
}

function ReviewRow({ k, v }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-slate2">{k}</span>
      <span className="font-semibold text-ink text-right truncate max-w-[60%]">{v || "—"}</span>
    </div>
  );
}
