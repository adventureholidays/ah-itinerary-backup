import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { X, Eye, Loader2, Pencil } from "lucide-react";
import { addDays } from "date-fns";

import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  getItinerary,
  createItinerary,
  updateItinerary,
  generateItineraryCode,
} from "@/lib/itineraryService";
import { itineraryStore } from "@/lib/itineraryStore";
import type { ItineraryRegion, ItineraryGroupType } from "@/lib/itineraryService";
import {
  DEFAULT_BANK_DETAILS,
  DEFAULT_TERMS_CONDITIONS,
  DEFAULT_CANCELLATION_POLICY,
  DEFAULT_COSTING_NOTE,
} from "@/lib/constants";

import type {
  Itinerary,
  Step1FormData,
  Step2FormData,
  Step3FormData,
  Step4FormData,
} from "@/types/itinerary";

import { Step1Summary } from "@/components/studio/Step1Summary";
import { Step2Itinerary } from "@/components/studio/Step2Itinerary";
import { Step3Details } from "@/components/studio/Step3Details";
import { Step4Policies } from "@/components/studio/Step4Policies";
import { ConsultantSelect } from "@/components/studio/ConsultantSelect";

const STEPS = ["summary", "itinerary", "details", "policies"] as const;

// ─── In-memory cache to avoid re-fetching the same counter ───────────────────
const counterCache = new Map<string, number>();

// ─── Group Types ──────────────────────────────────────────────────────────────

const GROUP_TYPES: { code: ItineraryGroupType; label: string }[] = [
  { code: "FIT", label: "Friends & Family" },
  { code: "SCH", label: "School" },
  { code: "CLG", label: "College" },
  { code: "COR", label: "Corporate" },
  { code: "CPL", label: "Couple" },
  { code: "GD",  label: "Group Departure" },
];

// ─── Category Selection Modal ──────────────────────────────────────────────────

interface CategoryModalProps {
  onConfirm: (
    region: ItineraryRegion,
    groupType: ItineraryGroupType,
    consultantName: string,
    consultantNumber: string
  ) => void;
  onClose: () => void;
}

const CategoryModal = ({ onConfirm, onClose }: CategoryModalProps) => {
  const [region, setRegion] = useState<ItineraryRegion | null>(null);
  const [groupType, setGroupType] = useState<ItineraryGroupType | null>(null);
  const [previewCode, setPreviewCode] = useState<string | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const [phase, setPhase] = useState<1 | 2>(1);
  const [consultantName, setConsultantName] = useState("");
  const [consultantPhone, setConsultantPhone] = useState("");

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!region || !groupType) {
      setPreviewCode(null);
      return;
    }

    // Clear any pending debounce timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    debounceTimer.current = setTimeout(async () => {
      const year = new Date().getFullYear().toString().slice(-2);
      const counterKey = `AH${year}-${region}-${groupType}`;
      const prefix = `${counterKey}-`;

      // ── Check cache first — zero Firestore reads if already fetched ──
      if (counterCache.has(counterKey)) {
        const cached = counterCache.get(counterKey)!;
        setPreviewCode(`${prefix}${String(cached).padStart(3, "0")}`);
        return;
      }

      // ── Cache miss → fetch from Supabase ──
      setLoadingPreview(true);
      try {
        const { supabase } = await import("@/lib/supabase");

        const { data } = await supabase
          .from("counters")
          .select("count")
          .eq("key", counterKey)
          .single();

        let next = (data?.count ?? 0) + 1;

        // Store in cache so subsequent visits to same key are free
        counterCache.set(counterKey, next);
        setPreviewCode(`${prefix}${String(next).padStart(3, "0")}`);
      } catch {
        setPreviewCode(null);
      } finally {
        // Always clear loading — never gate this on a cancelled flag
        setLoadingPreview(false);
      }
    }, 500);

    // Cleanup: only clear the pending timer, do NOT set a cancelled flag.
    // The clearTimeout is enough to prevent stale fetches when region/groupType
    // changes rapidly. Setting cancelled=true was incorrectly aborting in-flight
    // requests triggered by unrelated re-renders (e.g. loadingPreview toggling).
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [region, groupType]);

  const handleNextPhase = () => setPhase(2);

  const handleConfirm = async () => {
    if (!region || !groupType) return;
    setConfirming(true);
    await onConfirm(region, groupType, consultantName, consultantPhone);
    setConfirming(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-[460px] shadow-xl relative">

        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 className="text-lg font-semibold mb-1">Create New Itinerary</h2>
        <p className="text-sm text-muted-foreground mb-5">
          {phase === 1
            ? "Select the trip type to generate the correct itinerary code."
            : "Almost there! Select the consultant for this itinerary."}
        </p>

        {/* ── PHASE 1 ── */}
        {phase === 1 && (
          <>
            {/* Step 1 – Region */}
            <p className="text-sm font-medium mb-2">1. Trip Region</p>
            <div className="flex gap-3 mb-5">
              {(["DOM", "INTL"] as ItineraryRegion[]).map((r) => (
                <button
                  key={r}
                  onClick={() => setRegion(r)}
                  className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-colors ${
                    region === r
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-muted-foreground/30 hover:bg-muted"
                  }`}
                >
                  {r === "DOM" ? "🇮🇳 Domestic" : "✈️ International"}
                </button>
              ))}
            </div>

            {/* Step 2 – Group Type */}
            <p className="text-sm font-medium mb-2">2. Group Type</p>
            <div className="grid grid-cols-2 gap-2 mb-5">
              {GROUP_TYPES.map((g) => (
                <button
                  key={g.code}
                  onClick={() => setGroupType(g.code)}
                  className={`py-2 px-3 rounded-lg border text-sm font-medium text-left transition-colors ${
                    groupType === g.code
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-muted-foreground/30 hover:bg-muted"
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            {/* Live Code Preview */}
            <div
              className={`rounded-lg px-4 py-3 mb-5 text-sm flex items-center gap-2 transition-all ${
                previewCode || loadingPreview
                  ? "bg-muted border border-muted-foreground/20"
                  : "bg-muted/40 border border-dashed border-muted-foreground/20 text-muted-foreground"
              }`}
            >
              <span className="text-xs text-muted-foreground font-medium shrink-0">
                Code preview:
              </span>
              {loadingPreview ? (
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Generating…
                </span>
              ) : previewCode ? (
                <span className="font-mono font-semibold tracking-wide text-primary">
                  {previewCode}
                </span>
              ) : (
                <span className="italic">Select region &amp; group type above</span>
              )}
            </div>

            <Button
              className="w-full"
              disabled={!region || !groupType || loadingPreview}
              onClick={handleNextPhase}
            >
              Next: Select Consultant
            </Button>
          </>
        )}

        {/* ── PHASE 2 ── */}
        {phase === 2 && (
          <>
            {previewCode && (
              <div className="rounded-lg px-4 py-2.5 mb-5 bg-muted border border-muted-foreground/20 flex items-center gap-2 text-sm">
                <span className="text-xs text-muted-foreground font-medium shrink-0">
                  Itinerary code:
                </span>
                <span className="font-mono font-semibold tracking-wide text-primary">
                  {previewCode}
                </span>
              </div>
            )}

            <p className="text-sm font-medium mb-2">3. Consultant</p>
            <p className="text-xs text-muted-foreground mb-3">
              Select an existing consultant or add a new one. The mobile number will
              auto-fill when you select a name.
            </p>

            <ConsultantSelect
              selectedName={consultantName}
              selectedPhone={consultantPhone}
              onChange={(name, phone) => {
                setConsultantName(name);
                setConsultantPhone(phone);
              }}
            />

            {consultantPhone && (
              <p className="mt-2 text-xs text-muted-foreground">
                📞 {consultantPhone}
              </p>
            )}

            <div className="flex gap-2 mt-5">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setPhase(1)}
              >
                Back
              </Button>
              <Button
                className="flex-1"
                disabled={!consultantName || confirming}
                onClick={handleConfirm}
              >
                {confirming && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Confirm &amp; Continue
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// ─── Main Component ────────────────────────────────────────────────────────────

const ItineraryStudio = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [itineraryCode, setItineraryCode] = useState("");
  const [itineraryId, setItineraryId] = useState<string | undefined>(id);
  const [isEditingCode, setIsEditingCode] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [editedCode, setEditedCode] = useState("");

  const [showCategoryModal, setShowCategoryModal] = useState(!id);
  const [codeReady, setCodeReady] = useState(!!id);

  const isNewItinerary = !id;

  const isEqual = (a: any, b: any) => JSON.stringify(a) === JSON.stringify(b);

  // ------------------ FORM STATES ------------------
  const [step1Data, setStep1Data] = useState<Step1FormData>({
    consultantName: "",
    consultantNumber: "+91 ",
    quotationDate: new Date(),
    destination: "",
    duration: "",
    travelDate: new Date(),
    transportDetails: "",
    clientName: "",
    clientNumber: "",
    groupSize: 1,
    customHeadings: [],
    pricingSlots: [{ id: crypto.randomUUID(), label: "", price: 0, unit: "Per Pax" }],
    costingNote: DEFAULT_COSTING_NOTE,
  });

  const [step2Data, setStep2Data] = useState<Step2FormData>({
    showDay0: false,
    dayPlans: [{ id: crypto.randomUUID(), dayNumber: 1, title: "", activities: [] }],
  });

  const [step3Data, setStep3Data] = useState<Step3FormData>({
    notes: [],
    inclusions: [],
    exclusions: [],
  });

  const [step4Data, setStep4Data] = useState<Step4FormData>({
    termsConditions: DEFAULT_TERMS_CONDITIONS,
    cancellationPolicy: DEFAULT_CANCELLATION_POLICY,
    bankDetails: DEFAULT_BANK_DETAILS,
  });

  const [initialStep1Data, setInitialStep1Data] = useState<Step1FormData | null>(null);
  const [initialStep2Data, setInitialStep2Data] = useState<Step2FormData | null>(null);
  const [initialStep3Data, setInitialStep3Data] = useState<Step3FormData | null>(null);
  const [initialStep4Data, setInitialStep4Data] = useState<Step4FormData | null>(null);

  const hasUnsavedChanges = useMemo(() => {
    if (!initialStep1Data || !initialStep2Data || !initialStep3Data || !initialStep4Data)
      return false;
    return (
      !isEqual(step1Data, initialStep1Data) ||
      !isEqual(step2Data, initialStep2Data) ||
      !isEqual(step3Data, initialStep3Data) ||
      !isEqual(step4Data, initialStep4Data)
    );
  }, [step1Data, step2Data, step3Data, step4Data, initialStep1Data, initialStep2Data, initialStep3Data, initialStep4Data]);

  const canSave = isNewItinerary || hasUnsavedChanges;

  // ------------------ CATEGORY MODAL CONFIRM ------------------
  const handleCategoryConfirm = async (
    region: ItineraryRegion,
    groupType: ItineraryGroupType,
    consultantName: string,
    consultantNumber: string
  ) => {
    setShowCategoryModal(false);
    try {
      const code = await generateItineraryCode(region, groupType);
      setItineraryCode(code);
      setStep1Data((prev) => ({ ...prev, consultantName, consultantNumber }));
      setCodeReady(true);
    } catch {
      toast({ title: "Error generating code", variant: "destructive" });
    }
  };

  // ------------------ LOAD DATA (edit mode) ------------------
  useEffect(() => {
    if (!id) return;
    const init = async () => {
      try {
        const data = await getItinerary(id);
        if (data) {
          setItineraryCode(data.itineraryCode);
          const s1: Step1FormData = {
            consultantName: data.consultantName,
            consultantNumber: data.consultantNumber,
            quotationDate: data.quotationDate,
            destination: data.destination,
            duration: data.duration,
            travelDate: data.travelDate,
            transportDetails: data.transportDetails,
            clientName: data.clientName,
            clientNumber: data.clientNumber,
            groupSize: data.groupSize,
            customHeadings: data.customHeadings,
            pricingSlots: data.pricingSlots,
            costingNote: data.costingNote ?? DEFAULT_COSTING_NOTE,
          };
          const s2 = { showDay0: data.showDay0, dayPlans: data.dayPlans };
          const s3 = { notes: data.notes, inclusions: data.inclusions, exclusions: data.exclusions };
          const s4 = { termsConditions: data.termsConditions, cancellationPolicy: data.cancellationPolicy, bankDetails: data.bankDetails };
          setStep1Data(s1); setStep2Data(s2); setStep3Data(s3); setStep4Data(s4);
          setInitialStep1Data(s1); setInitialStep2Data(s2); setInitialStep3Data(s3); setInitialStep4Data(s4);
        }
      } catch {
        toast({ title: "Error loading itinerary", variant: "destructive" });
      }
      setLoading(false);
    };
    init();
  }, [id, toast]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) { e.preventDefault(); e.returnValue = ""; }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const handleCodeSave = async () => {
    if (!editedCode.trim()) {
      toast({ title: "Itinerary code cannot be empty", variant: "destructive" });
      return;
    }
    const trimmedCode = editedCode.trim();
    try {
      if (itineraryId) {
        await updateItinerary(itineraryId, { itineraryCode: trimmedCode, ...step1Data, ...step2Data, ...step3Data, ...step4Data });
        itineraryStore.refresh();
        toast({ title: "Itinerary code updated" });
      }
      setItineraryCode(trimmedCode);
      setIsEditingCode(false);
    } catch {
      toast({ title: "Error updating itinerary code", variant: "destructive" });
    }
  };

  const handleSave = async () => {
    if (!itineraryCode.trim()) {
      toast({ title: "Itinerary code cannot be empty", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const data: Omit<Itinerary, "id" | "createdAt" | "updatedAt"> = {
        itineraryCode,
        ...step1Data,
        groupSize: step1Data.groupSize,
        ...step2Data,
        ...step3Data,
        ...step4Data,
      };
      if (itineraryId) {
        await updateItinerary(itineraryId, data);
        itineraryStore.refresh();
        toast({ title: "Itinerary saved successfully" });
      } else {
        const newId = await createItinerary(data);
        setItineraryId(newId);
        navigate(`/studio/${newId}`, { replace: true });
        itineraryStore.refresh();
        toast({ title: "Itinerary created successfully" });
      }
      setInitialStep1Data(step1Data);
      setInitialStep2Data(step2Data);
      setInitialStep3Data(step3Data);
      setInitialStep4Data(step4Data);
      setIsEditingCode(false);
    } catch (err) {
      console.error("Error saving itinerary:", err);
      const message = err instanceof Error
        ? err.message
        : (err as any)?.message ?? JSON.stringify(err);
      toast({ title: "Error saving itinerary", description: message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handlePreview = () => {
    if (!itineraryId || hasUnsavedChanges) return;
    navigate(`/preview/${itineraryId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {showCategoryModal && (
        <CategoryModal
          onConfirm={handleCategoryConfirm}
          onClose={() => navigate("/")}
        />
      )}

      {!showCategoryModal && codeReady && (
        <>
          {/* HEADER */}
          <header className="sticky top-0 z-50 border-b bg-card">
            <div className="container flex items-center justify-between py-4">
              <div className="flex items-center gap-4">
                <Logo size="sm" />
                <div>
                  <div className="flex items-center gap-3">
                    {isEditingCode ? (
                      <div className="flex items-center gap-2">
                        <input
                          value={editedCode}
                          onChange={(e) => setEditedCode(e.target.value)}
                          className="border px-3 py-2 rounded text-m font-semibold w-56"
                        />
                        <button onClick={handleCodeSave} className="text-green-600">✓</button>
                        <button onClick={() => setIsEditingCode(false)} className="text-red-500">✕</button>
                      </div>
                    ) : (
                      <p className="text-m text-muted-foreground">{itineraryCode}</p>
                    )}
                    {!isEditingCode && (
                      <button onClick={() => { setEditedCode(itineraryCode); setIsEditingCode(true); }}>
                        <Pencil className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={handlePreview}
                  disabled={saving || hasUnsavedChanges || !itineraryId}
                >
                  <Eye className="mr-2 h-4 w-4" />
                  Preview itinerary
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    if (hasUnsavedChanges || isNewItinerary) setShowLeaveConfirm(true);
                    else navigate("/management");
                  }}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* STEP NAVIGATION */}
            <div className="container pb-4 flex gap-2">
              {STEPS.map((step, index) => (
                <button
                  key={step}
                  onClick={() => setCurrentStep(index)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    currentStep === index
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  Step {index + 1}: {step}
                </button>
              ))}
            </div>
          </header>

          {/* MAIN CONTENT */}
          <main className="flex-1 container py-8">
            {currentStep === 0 && (
              <Step1Summary
                data={step1Data}
                onChange={(newData) => {
                  // When travel date changes, auto-recalculate all day dates
                  if (newData.travelDate?.getTime() !== step1Data.travelDate?.getTime()) {
                    setStep2Data((prev) => ({
                      ...prev,
                      dayPlans: prev.dayPlans.map((day) => ({
                        ...day,
                        date: addDays(newData.travelDate, day.dayNumber - 1),
                      })),
                    }));
                  }
                  setStep1Data(newData);
                }}
                onNext={() => setCurrentStep(1)}
              />
            )}
            {currentStep === 1 && (
              <Step2Itinerary
                data={step2Data}
                onChange={(data) => setStep2Data(data)}
                travelStartDate={step1Data.travelDate}
                onPrevious={() => setCurrentStep(0)}
                onNext={() => setCurrentStep(2)}
              />
            )}
            {currentStep === 2 && (
              <Step3Details
                data={step3Data}
                onChange={(data) => setStep3Data(data)}
                onPrevious={() => setCurrentStep(1)}
                onNext={() => setCurrentStep(3)}
              />
            )}
            {currentStep === 3 && (
              <Step4Policies
                data={step4Data}
                onChange={(data) => setStep4Data(data)}
                onPrevious={() => setCurrentStep(2)}
                onSave={handleSave}
                onPreview={handlePreview}
                saving={saving}
                canPreview={!hasUnsavedChanges && !!itineraryId}
              />
            )}
          </main>

          {/* FOOTER */}
          <footer className="sticky bottom-0 border-t bg-card py-4">
            <div className="container flex justify-end gap-2">
              <Button onClick={handleSave} disabled={saving || !canSave}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Confirm & Save
              </Button>
            </div>
          </footer>

          {/* LEAVE CONFIRM MODAL */}
          {showLeaveConfirm && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 w-[400px] shadow-lg">
                <h2 className="text-lg font-semibold mb-4">Unsaved Changes</h2>
                <p className="text-sm text-muted-foreground mb-6">
                  Your itinerary is not saved. Are you sure you want to go back without saving?
                </p>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setShowLeaveConfirm(false)}>No</Button>
                  <Button variant="destructive" onClick={() => navigate("/management")}>Yes</Button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ItineraryStudio;
