import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import {
  Eye, Pencil, Copy, Trash2, Search, Plus, Bookmark,
  Loader2, Download, AlertTriangle, FileText,
  ChevronsUpDown, RefreshCw, X, Hash, CheckCircle2, RotateCcw,
  ChevronLeft, ChevronRight,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import {
  deleteItinerary, duplicateItinerary,
  getCounters, setCounter, bulkUpdateTermsConditions, bulkUpdateCancellationPolicy,
  getItinerariesPage, getAllItinerariesLite, getAllItinerariesFull,
  REGIONS, GROUP_TYPES,
} from "@/lib/itineraryService";
import { DEFAULT_TERMS_CONDITIONS, DEFAULT_CANCELLATION_POLICY } from "@/lib/constants";
import type { CounterEntry, ItineraryListItem, ItineraryLite } from "@/lib/itineraryService";
import type { Itinerary } from "@/types/itinerary";

const PAGE_SIZE = 50;

// ─── Constants ────────────────────────────────────────────────────────────────

const DELETE_PASSWORD = import.meta.env.VITE_SUPABASE_MPPASSWORD;

const ALL_COLUMNS: { key: string; label: string; isArray?: boolean }[] = [
  { key: "itineraryCode",     label: "Itinerary Code"    },
  { key: "clientName",        label: "Client Name"       },
  { key: "consultantName",    label: "Consultant Name"   },
  { key: "consultantNumber",  label: "Consultant Number" },
  { key: "quotationDate",     label: "Quotation Date"    },
  { key: "destination",       label: "Destination"       },
  { key: "duration",          label: "Duration"          },
  { key: "travelDate",        label: "Travel Date"       },
  { key: "transportDetails",  label: "Transport Details" },
  { key: "groupSize",         label: "Group Size (Pax)"  },
  { key: "notes",             label: "Notes",            isArray: true },
  { key: "inclusions",        label: "Inclusions",       isArray: true },
  { key: "exclusions",        label: "Exclusions",       isArray: true },
  { key: "termsConditions",   label: "Terms & Conditions" },
  { key: "cancellationPolicy",label: "Cancellation Policy" },
  { key: "dayPlans",          label: "Day Plans",        isArray: true },
  { key: "pricingSlots",      label: "Pricing Slots",    isArray: true },
];

const REGION_META: Record<string, { label: string; color: string; bg: string; border: string; dot: string }> = {
  DOM:  { label: "Domestic",      color: "text-emerald-700", bg: "bg-emerald-50",  border: "border-emerald-200", dot: "bg-emerald-500" },
  INTL: { label: "International", color: "text-blue-700",    bg: "bg-blue-50",     border: "border-blue-200",    dot: "bg-blue-500"    },
};

const TYPE_META: Record<string, { label: string }> = {
  FIT: { label: "FIT – Fully Independent" },
  SCH: { label: "SCH – School Group"      },
  CLG: { label: "CLG – College Group"     },
  COR: { label: "COR – Corporate"         },
  CPL: { label: "CPL – Couple"            },
  GD:  { label: "GD – General / Default"  },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getCategory = (code: string): "DOM" | "INTL" | "OTHER" =>
  code.toUpperCase().includes("DOM") ? "DOM"
  : code.toUpperCase().includes("INTL") ? "INTL"
  : "OTHER";

const GROUP_TYPE_LIST = ["FIT", "SCH", "CLG", "COR", "CPL", "GD"] as const;
type GroupTypeCode = typeof GROUP_TYPE_LIST[number];

const getGroupType = (code: string): GroupTypeCode | "OTHER" => {
  const upper = code.toUpperCase().split("-");
  return GROUP_TYPE_LIST.find((g) => upper.includes(g)) ?? "OTHER";
};

const serializeField = (val: any): string => {
  if (val == null) return "";
  if (Array.isArray(val)) return val.map((v) => typeof v === "object" ? JSON.stringify(v) : String(v)).join(" | ");
  if (val instanceof Date) return val.toLocaleDateString();
  return String(val);
};

const nextSuffixedCode = (code: string): string => {
  const match = code.match(/^(.*?)([A-Z]+)$/);
  if (!match) return code + "A";
  const base = match[1];
  const suffix = match[2];
  const inc = (s: string): string => {
    const chars = s.split("");
    let carry = true;
    for (let i = chars.length - 1; i >= 0 && carry; i--) {
      if (chars[i] === "Z") { chars[i] = "A"; }
      else { chars[i] = String.fromCharCode(chars[i].charCodeAt(0) + 1); carry = false; }
    }
    if (carry) chars.unshift("A");
    return chars.join("");
  };
  return base + inc(suffix);
};

const generateNextSequentialCode = (allCodes: string[], existingCode: string): string => {
  const codeMatch = existingCode.match(/^([A-Z]+\d*)-([A-Z]+)-([A-Z]+)-(\d+)[A-Z]*$/i);
  if (!codeMatch) return existingCode + "-COPY";
  const [, prefixPart, categoryPart, typePart] = codeMatch;
  const patternBase = `${prefixPart}-${categoryPart}-${typePart}-`;
  const numbers = allCodes
    .filter((c) => c.toUpperCase().startsWith(patternBase.toUpperCase()))
    .map((c) => { const m = c.match(/-(\d+)[A-Z]*$/i); return m ? parseInt(m[1], 10) : 0; })
    .filter((n) => !isNaN(n));
  const maxNum = numbers.length > 0 ? Math.max(...numbers) : 0;
  return `${prefixPart}-${categoryPart}-${typePart}-${String(maxNum + 1).padStart(3, "0")}`;
};

// ─── Counter Manager Modal ────────────────────────────────────────────────────

const COUNTER_PASSWORD = import.meta.env.VITE_SUPABASE_CSPASSWORD;

const CounterManagerModal = ({
  open, onClose,
}: {
  open: boolean;
  onClose: () => void;
}) => {
  const { toast } = useToast();
  const [counters, setCounters] = useState<CounterEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState<Record<string, boolean>>({});

  // Password gate — resets every time modal opens
  const [unlocked, setUnlocked] = useState(false);
  const [pwInput, setPwInput] = useState("");
  const [pwError, setPwError] = useState(false);

  const handleUnlock = () => {
    if (pwInput === COUNTER_PASSWORD) {
      setUnlocked(true);
      setPwError(false);
      setPwInput("");
    } else {
      setPwError(true);
    }
  };

  const fetchCounters = async () => {
    setLoading(true);
    try {
      const data = await getCounters();
      setCounters(data);
      const initEdits: Record<string, string> = {};
      data.forEach((c) => { initEdits[c.key] = String(c.next).padStart(3, "0"); });
      setEdits(initEdits);
    } catch {
      toast({ title: "Failed to load counters", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  // Reset lock every time modal opens
  useEffect(() => {
    if (open) {
      setUnlocked(false);
      setPwInput("");
      setPwError(false);
      setSaved({});
    }
  }, [open]);

  // Fetch counters only after password verified
  useEffect(() => {
    if (unlocked) fetchCounters();
  }, [unlocked]);

  const handleChange = (key: string, raw: string) => {
    // allow only digits, max 3 chars
    const digits = raw.replace(/\D/g, "").slice(0, 3);
    setEdits((p) => ({ ...p, [key]: digits }));
  };

  const handleSave = async (entry: CounterEntry) => {
    const raw = edits[entry.key] ?? "";
    const num = parseInt(raw, 10);
    if (!raw || isNaN(num) || num < 1 || num > 999) {
      toast({ title: "Enter a number between 001 and 999", variant: "destructive" });
      return;
    }
    setSaving((p) => ({ ...p, [entry.key]: true }));
    try {
      await setCounter(entry.key, num);
      // update local state
      setCounters((prev) =>
        prev.map((c) =>
          c.key === entry.key ? { ...c, current: num - 1, next: num } : c
        )
      );
      setSaved((p) => ({ ...p, [entry.key]: true }));
      setTimeout(() => setSaved((p) => ({ ...p, [entry.key]: false })), 2000);
      toast({ title: `${entry.key}: next code set to ${String(num).padStart(3, "0")}` });
    } catch {
      toast({ title: "Failed to update counter", variant: "destructive" });
    } finally {
      setSaving((p) => ({ ...p, [entry.key]: false }));
    }
  };

  const handleReset = (entry: CounterEntry) => {
    setEdits((p) => ({ ...p, [entry.key]: String(entry.next).padStart(3, "0") }));
  };

  const year = new Date().getFullYear().toString().slice(-2);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl w-[calc(100vw-2rem)] sm:w-full max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Hash className="h-5 w-5 text-primary" />
            Code Sequence Manager
          </DialogTitle>
          <p className="text-xs text-muted-foreground mt-0.5">
            View and edit the next itinerary number for each category · Year AH{year}
          </p>
        </DialogHeader>

        {/* ── Password gate ── */}
        {!unlocked ? (
          <div className="space-y-4 py-2">
            <div className="rounded-xl bg-violet-50 border border-violet-200 px-4 py-3 flex items-start gap-3">
              <AlertTriangle className="h-4 w-4 text-violet-600 mt-0.5 shrink-0" />
              <p className="text-xs text-violet-700 leading-relaxed">
                Changing sequence counters affects all future itinerary codes.
                Enter the administrator password to proceed.
              </p>
            </div>
            <div>
              <Label className="text-sm">Administrator Password</Label>
              <Input
                type="password"
                value={pwInput}
                autoFocus
                onChange={(e) => { setPwInput(e.target.value); setPwError(false); }}
                onKeyDown={(e) => e.key === "Enter" && handleUnlock()}
                className={`mt-1.5 ${pwError ? "border-destructive ring-1 ring-destructive/30" : ""}`}
                placeholder="Enter password"
              />
              {pwError && (
                <p className="text-xs text-destructive mt-1.5 flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" /> Incorrect password. Try again.
                </p>
              )}
            </div>
            <DialogFooter className="flex-col sm:flex-row gap-2 pt-1">
              <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">Cancel</Button>
              <Button onClick={handleUnlock} disabled={!pwInput} className="w-full sm:w-auto">
                Unlock
              </Button>
            </DialogFooter>
          </div>
        ) : loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-5">
            {REGIONS.map((region) => {
              const meta = REGION_META[region];
              const regionCounters = counters.filter((c) => c.region === region);
              return (
                <div key={region} className={`rounded-xl border ${meta.border} overflow-hidden`}>
                  {/* Region header */}
                  <div className={`${meta.bg} px-4 py-2.5 flex items-center gap-2 border-b ${meta.border}`}>
                    <span className={`inline-block w-2 h-2 rounded-full ${meta.dot}`} />
                    <span className={`font-semibold text-sm ${meta.color}`}>{meta.label} ({region})</span>
                    <span className={`text-xs ${meta.color} opacity-60 ml-auto`}>AH{year}-{region}-***-###</span>
                  </div>

                  {/* Group type rows */}
                  <div className="divide-y divide-border">
                    {GROUP_TYPES.map((gt) => {
                      const entry = regionCounters.find((c) => c.groupType === gt);
                      if (!entry) return null;
                      const editVal = edits[entry.key] ?? "";
                      const displayNum = editVal || "001";
                      const previewCode = `${entry.key}-${displayNum.padStart(3, "0")}`;
                      const isDirty = editVal !== String(entry.next).padStart(3, "0");
                      const isSaving = saving[entry.key] ?? false;
                      const isSaved = saved[entry.key] ?? false;

                      return (
                        <div
                          key={gt}
                          className="px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3"
                        >
                          {/* Label */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono font-bold bg-muted px-1.5 py-0.5 rounded text-foreground">
                                {gt}
                              </span>
                              <span className="text-xs text-muted-foreground truncate">
                                {TYPE_META[gt]?.label ?? gt}
                              </span>
                            </div>
                            <div className="mt-1.5 flex items-center gap-1.5">
                              <span className="text-[10px] text-muted-foreground">Next code preview:</span>
                              <code className="text-[11px] font-mono font-semibold text-foreground tracking-wide">
                                {previewCode}
                              </code>
                            </div>
                          </div>

                          {/* Editable number + actions */}
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-xs text-muted-foreground font-mono hidden sm:inline">
                              {entry.key}-
                            </span>

                            {/* 3-digit input */}
                            <div className="relative">
                              <Input
                                value={editVal}
                                onChange={(e) => handleChange(entry.key, e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleSave(entry)}
                                className={`w-16 h-8 text-center font-mono text-sm font-bold tracking-widest px-1
                                  ${isDirty ? "border-amber-400 ring-1 ring-amber-300" : ""}
                                  ${isSaved ? "border-emerald-400 ring-1 ring-emerald-300" : ""}
                                `}
                                maxLength={3}
                                placeholder="001"
                                inputMode="numeric"
                              />
                            </div>

                            {/* Reset (only when dirty) */}
                            {isDirty && (
                              <button
                                onClick={() => handleReset(entry)}
                                className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                                title="Reset to current value"
                              >
                                <RotateCcw className="h-3.5 w-3.5 text-muted-foreground" />
                              </button>
                            )}

                            {/* Save button */}
                            <Button
                              size="sm"
                              variant={isSaved ? "outline" : "default"}
                              className={`h-8 px-3 text-xs min-w-[64px] transition-all ${
                                isSaved ? "border-emerald-400 text-emerald-600" : ""
                              }`}
                              disabled={isSaving || !isDirty}
                              onClick={() => handleSave(entry)}
                            >
                              {isSaving ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : isSaved ? (
                                <span className="flex items-center gap-1">
                                  <CheckCircle2 className="h-3 w-3" /> Saved
                                </span>
                              ) : (
                                "Set"
                              )}
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* Info box */}
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-700 leading-relaxed">
              <span className="font-semibold">⚠️ Note:</span> The number you enter is where the next
              created itinerary will start. For example, setting{" "}
              <code className="font-mono font-bold">005</code> means the next itinerary gets code ending in{" "}
              <code className="font-mono font-bold">005</code>.
              Existing itineraries are not affected.
            </div>
          </div>
        )}

        <DialogFooter className="pt-2">
          <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
            Close
          </Button>
          <Button variant="outline" onClick={fetchCounters} disabled={loading} className="w-full sm:w-auto">
            <RefreshCw className={`mr-2 h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// ─── Duplicate Options Modal ──────────────────────────────────────────────────

type DuplicateOption = "dummy" | "same-code" | "different-code";

const DuplicateModal = ({
  open, onClose, onConfirm, itinerary, allCodes, loading,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: (option: DuplicateOption) => void;
  itinerary: ItineraryListItem | null;
  allCodes: string[];
  loading: boolean;
}) => {
  const [selected, setSelected] = useState<DuplicateOption | null>(null);

  const handleClose = () => { setSelected(null); onClose(); };
  const handleConfirm = () => { if (!selected) return; onConfirm(selected); };

  const sameCodePreview = itinerary ? nextSuffixedCode(itinerary.itineraryCode) : "";
  const diffCodePreview = itinerary ? generateNextSequentialCode(allCodes, itinerary.itineraryCode) : "";

  const options = [
    {
      key: "dummy" as DuplicateOption,
      icon: "📋",
      label: "Dummy Copy",
      description: "Creates a duplicate without any itinerary code. Useful as a blank template.",
      activeBg: "bg-slate-50", activeBorder: "border-slate-400", activeText: "text-slate-700",
    },
    {
      key: "same-code" as DuplicateOption,
      icon: "🔁",
      label: "Same Code, Different Name",
      description: "Duplicates with a variant of the existing code by appending a letter suffix.",
      preview: sameCodePreview, previewLabel: "New code",
      activeBg: "bg-blue-50", activeBorder: "border-blue-400", activeText: "text-blue-700",
    },
    {
      key: "different-code" as DuplicateOption,
      icon: "🆕",
      label: "Different Code",
      description: "Generates a brand-new sequential code continuing from the latest entry.",
      preview: diffCodePreview, previewLabel: "New code",
      activeBg: "bg-emerald-50", activeBorder: "border-emerald-400", activeText: "text-emerald-700",
    },
  ];

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md w-[calc(100vw-2rem)] sm:w-full">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Copy className="h-5 w-5 text-primary" /> Duplicate Itinerary
          </DialogTitle>
        </DialogHeader>
        {itinerary && (
          <div className="rounded-xl bg-muted/40 border px-4 py-2.5 -mt-1">
            <p className="text-xs text-muted-foreground">Duplicating</p>
            <p className="font-semibold text-sm leading-tight mt-0.5">{itinerary.clientName}</p>
            <p className="text-[11px] font-mono text-muted-foreground mt-0.5">{itinerary.itineraryCode}</p>
          </div>
        )}
        <div className="space-y-2.5">
          {options.map((opt) => {
            const isSelected = selected === opt.key;
            return (
              <button
                key={opt.key}
                onClick={() => setSelected(opt.key)}
                className={`w-full text-left rounded-xl border-2 px-4 py-3 transition-all duration-150 ${
                  isSelected ? `${opt.activeBg} ${opt.activeBorder}` : "border-border hover:border-border/80 hover:bg-muted/30"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-lg mt-0.5 shrink-0">{opt.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className={`font-semibold text-sm ${isSelected ? opt.activeText : "text-foreground"}`}>{opt.label}</p>
                      <div className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center transition-all ${
                        isSelected ? `${opt.activeBorder} bg-white` : "border-muted-foreground/30"
                      }`}>
                        {isSelected && <div className={`w-2 h-2 rounded-full ${opt.activeBg.replace("-50", "-500")}`} />}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{opt.description}</p>
                    {opt.preview && (
                      <div className={`mt-2 inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 ${isSelected ? opt.activeBg : "bg-muted/50"}`}>
                        <span className="text-[10px] text-muted-foreground">{opt.previewLabel}:</span>
                        <code className={`text-xs font-mono font-semibold ${isSelected ? opt.activeText : "text-foreground"}`}>{opt.preview}</code>
                      </div>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        <DialogFooter className="flex-col sm:flex-row gap-2 pt-1">
          <Button variant="outline" onClick={handleClose} className="w-full sm:w-auto" disabled={loading}>Cancel</Button>
          <Button onClick={handleConfirm} disabled={!selected || loading} className="w-full sm:w-auto">
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Copy className="mr-2 h-4 w-4" />}
            Duplicate
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// ─── Password Dialog ──────────────────────────────────────────────────────────

const PasswordDialog = ({
  open, onClose, onSuccess, title, description,
}: {
  open: boolean; onClose: () => void; onSuccess: () => void; title: string; description?: string;
}) => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);

  const handleClose = () => { setPassword(""); setError(false); onClose(); };
  const handleSubmit = () => {
    if (password !== DELETE_PASSWORD) { setError(true); return; }
    setPassword(""); setError(false); onSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-sm w-[calc(100vw-2rem)] sm:w-full">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />{title}
          </DialogTitle>
        </DialogHeader>
        {description && <p className="text-sm text-muted-foreground -mt-2">{description}</p>}
        <div>
          <Label>Administrator Password</Label>
          <Input
            type="password" value={password} autoFocus
            onChange={(e) => { setPassword(e.target.value); setError(false); }}
            className={`mt-1 ${error ? "border-destructive" : ""}`}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          />
          {error && <p className="text-xs text-destructive mt-1">Incorrect password.</p>}
        </div>
        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={handleClose} className="w-full sm:w-auto">Cancel</Button>
          <Button variant="destructive" disabled={!password} onClick={handleSubmit} className="w-full sm:w-auto">Confirm</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// ─── Download Modal ───────────────────────────────────────────────────────────

const DownloadModal = ({ open, onClose, itineraries }: { open: boolean; onClose: () => void; itineraries: Itinerary[] }) => {
  const { toast } = useToast();
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedCols, setSelectedCols] = useState<string[]>(ALL_COLUMNS.map((c) => c.key));
  const toggleCol = (key: string) =>
    setSelectedCols((p) => p.includes(key) ? p.filter((k) => k !== key) : [...p, key]);

  const effectiveDate = (item: Itinerary): Date => {
    const u = new Date(item.updatedAt), c = new Date(item.createdAt);
    return u.getTime() - c.getTime() > 60_000 ? u : c;
  };

  const filtered = useMemo(() => itineraries.filter((item) => {
    const d = effectiveDate(item);
    const from = fromDate ? new Date(fromDate) : null;
    const to = toDate ? (() => { const dt = new Date(toDate); dt.setHours(23,59,59,999); return dt; })() : null;
    if (from && d < from) return false;
    if (to && d > to) return false;
    return true;
  }), [itineraries, fromDate, toDate]);

  const domRows  = filtered.filter((i) => getCategory(i.itineraryCode) === "DOM");
  const intlRows = filtered.filter((i) => getCategory(i.itineraryCode) === "INTL");

  const buildSheet = (rows: Itinerary[]) => {
    const cols = ALL_COLUMNS.filter((c) => selectedCols.includes(c.key));
    return XLSX.utils.aoa_to_sheet([
      cols.map((c) => c.label),
      ...rows.map((item) => cols.map(({ key }) => serializeField((item as any)[key]))),
    ]);
  };

  const handleDownload = () => {
    if (!filtered.length) { toast({ title: "No itineraries in range", variant: "destructive" }); return; }
    if (!selectedCols.length) { toast({ title: "Select at least one column", variant: "destructive" }); return; }
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, buildSheet(domRows), "Domestic");
    XLSX.utils.book_append_sheet(wb, buildSheet(intlRows), "International");
    XLSX.writeFile(wb, `itineraries_export_${Date.now()}.xlsx`);
    toast({ title: `Exported ${filtered.length} records — ${domRows.length} DOM · ${intlRows.length} INTL` });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto w-[calc(100vw-2rem)] sm:w-full">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="h-5 w-5 text-primary" />Export to Excel
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-5">
          <div>
            <p className="text-sm font-medium mb-3">Filter by Effective Date</p>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs text-muted-foreground">From</Label><Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="mt-1" /></div>
              <div><Label className="text-xs text-muted-foreground">To</Label><Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="mt-1" /></div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              { label: "Total", val: filtered.length, cls: "text-foreground" },
              { label: "🏠 Domestic", val: domRows.length, cls: "text-emerald-600" },
              { label: "✈️ Intl", val: intlRows.length, cls: "text-blue-600" },
            ].map(({ label, val, cls }) => (
              <div key={label} className="rounded-xl border bg-muted/30 p-3">
                <p className={`text-2xl font-bold ${cls}`}>{val}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
              </div>
            ))}
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Columns to Export</Label>
              <div className="flex gap-3 text-xs">
                <button className="text-primary underline" onClick={() => setSelectedCols(ALL_COLUMNS.map((c) => c.key))}>All</button>
                <span className="text-muted-foreground">|</span>
                <button className="text-muted-foreground underline" onClick={() => setSelectedCols([])}>None</button>
              </div>
            </div>
            <div className="rounded-xl border p-3 grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto">
              {ALL_COLUMNS.map(({ key, label, isArray }) => (
                <div key={key} className="flex items-start gap-2 cursor-pointer" onClick={() => toggleCol(key)}>
                  <Checkbox checked={selectedCols.includes(key)} id={`col-${key}`} className="mt-0.5 shrink-0" />
                  <label htmlFor={`col-${key}`} className="text-sm cursor-pointer leading-tight select-none">
                    {label}{isArray && <span className="ml-1 text-[10px] text-muted-foreground">[arr]</span>}
                  </label>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 text-xs text-blue-700">
            📊 Excel will have 2 sheets: Domestic · International
          </div>
        </div>
        <DialogFooter className="pt-2 flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">Cancel</Button>
          <Button onClick={handleDownload} disabled={!selectedCols.length} className="w-full sm:w-auto">
            <Download className="mr-2 h-4 w-4" />Download Excel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// ─── Delete All Modal ─────────────────────────────────────────────────────────

const DeleteAllModal = ({ open, onClose, onDeleted, itineraries }: {
  open: boolean; onClose: () => void; onDeleted: () => void; itineraries: ItineraryLite[];
}) => {
  const { toast } = useToast();
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  const [pwError, setPwError] = useState(false);

  const reset = () => { setFromDate(""); setToDate(""); setPassword(""); setStep(1); setPwError(false); };
  const handleClose = () => { reset(); onClose(); };

  const toDeleteList = useMemo(() => {
    let f = itineraries;
    if (fromDate) f = f.filter((i) => new Date(i.createdAt) >= new Date(fromDate));
    if (toDate) { const to = new Date(toDate); to.setHours(23,59,59,999); f = f.filter((i) => new Date(i.createdAt) <= to); }
    return f;
  }, [itineraries, fromDate, toDate]);

  const handlePasswordSubmit = async () => {
    if (password !== DELETE_PASSWORD) { setPwError(true); return; }
    setLoading(true);
    try {
      await Promise.all(toDeleteList.map((i) => deleteItinerary(i.id!)));
      toast({ title: `${toDeleteList.length} deleted` });
      onDeleted(); handleClose();
    } catch {
      toast({ title: "Error deleting", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md w-[calc(100vw-2rem)] sm:w-full">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />Delete Itineraries
          </DialogTitle>
        </DialogHeader>
        {step === 1 ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Select date range or leave blank to target all.</p>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs text-muted-foreground">From</Label><Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="mt-1" /></div>
              <div><Label className="text-xs text-muted-foreground">To</Label><Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="mt-1" /></div>
            </div>
            <div className="rounded-xl bg-destructive/10 border border-destructive/20 p-3">
              <p className="text-sm font-semibold text-destructive">{toDeleteList.length} itinerary(s) will be deleted</p>
            </div>
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={handleClose} className="w-full sm:w-auto">Cancel</Button>
              <Button variant="destructive" disabled={!toDeleteList.length} onClick={() => setStep(2)} className="w-full sm:w-auto">Continue →</Button>
            </DialogFooter>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl bg-destructive/10 border border-destructive/20 p-4">
              <p className="font-bold text-destructive text-sm">⚠️ Permanently delete {toDeleteList.length} itinerary(s)?</p>
            </div>
            <div>
              <Label>Administrator Password</Label>
              <Input
                type="password" value={password}
                onChange={(e) => { setPassword(e.target.value); setPwError(false); }}
                className={`mt-1 ${pwError ? "border-destructive" : ""}`}
                onKeyDown={(e) => e.key === "Enter" && handlePasswordSubmit()}
              />
              {pwError && <p className="text-xs text-destructive mt-1">Incorrect password.</p>}
            </div>
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={() => setStep(1)} className="w-full sm:w-auto">← Back</Button>
              <Button variant="destructive" disabled={loading || !password} onClick={handlePasswordSubmit} className="w-full sm:w-auto">
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}Delete Now
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

// ─── Bulk T&C Update Modal ────────────────────────────────────────────────────

const BulkTCModal = ({ open, onClose, count, onConfirm, loading }: {
  open: boolean; onClose: () => void; count: number;
  onConfirm: () => void; loading: boolean;
}) => (
  <Dialog open={open} onOpenChange={onClose}>
    <DialogContent className="max-w-md w-[calc(100vw-2rem)] sm:w-full">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" /> Update Default Policies
        </DialogTitle>
      </DialogHeader>
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">
          This will overwrite <strong>Terms &amp; Conditions</strong> and <strong>Cancellation Policy</strong> for <strong>all {count} itineraries</strong> with the latest version.
        </p>
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-800">
          Existing policy text in every itinerary will be replaced. This cannot be undone.
        </div>
      </div>
      <DialogFooter className="flex-col sm:flex-row gap-2">
        <Button variant="outline" onClick={onClose} disabled={loading} className="w-full sm:w-auto">Cancel</Button>
        <Button onClick={onConfirm} disabled={loading} className="w-full sm:w-auto">
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileText className="mr-2 h-4 w-4" />}
          Update All
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

// ─── Itinerary Table ──────────────────────────────────────────────────────────

const ItineraryTable = ({
  items, sortKey, sortDir, onSort, onView, onEdit, onDuplicate, onDelete, actionLoading,
}: {
  items: ItineraryListItem[]; sortKey: string; sortDir: "asc" | "desc";
  onSort: (col: string) => void; onView: (id: string) => void;
  onEdit: (id: string) => void; onDuplicate: (id: string) => void;
  onDelete: (id: string) => void; actionLoading: string | null;
}) => {
  const clickTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const handleHeadClick = (col: string) => {
    if (clickTimers.current[col]) {
      clearTimeout(clickTimers.current[col]);
      delete clickTimers.current[col];
      onSort(col);
    } else {
      clickTimers.current[col] = setTimeout(() => { delete clickTimers.current[col]; }, 350);
    }
  };

  const SortableHead = ({ col, label }: { col: string; label: string }) => (
    <TableHead
      className="font-bold text-xs uppercase tracking-wide cursor-pointer select-none hover:bg-muted/60 transition-colors whitespace-nowrap"
      onClick={() => handleHeadClick(col)} title="Double-click to sort"
    >
      <div className="flex items-center gap-1">
        {label}
        {sortKey === col
          ? (sortDir === "asc" ? <span className="text-primary text-xs">↑</span> : <span className="text-primary text-xs">↓</span>)
          : <ChevronsUpDown className="h-3 w-3 text-muted-foreground/40" />}
      </div>
    </TableHead>
  );

  return (
    <div className="rounded-2xl border bg-card overflow-x-auto shadow-sm">
      <Table className="min-w-[860px]">
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <SortableHead col="quotationDate" label="Quot. Date" />
            <SortableHead col="clientName"    label="Name / Code" />
            <SortableHead col="destination"   label="Destination" />
            <SortableHead col="duration"      label="Duration" />
            <SortableHead col="groupSize"     label="Pax" />
            <SortableHead col="consultantName"label="Consultant" />
            <TableHead className="text-right font-bold text-xs uppercase tracking-wide">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id} className="hover:bg-muted/20 transition-colors group">
              <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                {item.quotationDate
                  ? new Date(item.quotationDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                  : "—"}
              </TableCell>
              <TableCell>
                <div className="font-semibold leading-tight">{item.clientName}</div>
                <div className="text-[10px] text-muted-foreground font-mono mt-0.5">{item.itineraryCode}</div>
              </TableCell>
              <TableCell className="font-medium">{item.destination}</TableCell>
              <TableCell className="text-sm text-muted-foreground whitespace-nowrap">{item.duration}</TableCell>
              <TableCell><span className="font-bold tabular-nums">{item.groupSize}</span></TableCell>
              <TableCell className="text-sm text-muted-foreground">{item.consultantName}</TableCell>
              <TableCell>
                <div className="flex justify-end gap-0.5 opacity-60 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onView(item.id!)} title="View"><Eye className="h-3.5 w-3.5" /></Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit(item.id!)} title="Edit"><Pencil className="h-3.5 w-3.5" /></Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" disabled={actionLoading === item.id} onClick={() => onDuplicate(item.id!)} title="Duplicate">
                    {actionLoading === item.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Copy className="h-3.5 w-3.5" />}
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onDelete(item.id!)} title="Delete">
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
          {items.length === 0 && (
            <TableRow>
              <TableCell colSpan={8} className="text-center py-12 text-muted-foreground text-sm">
                No itineraries found
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

// ─── Management Page ──────────────────────────────────────────────────────────

const ManagementPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [actionLoading, setActionLoading]   = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [showDeletePwDialog, setShowDeletePwDialog] = useState(false);
  const [duplicateModalOpen, setDuplicateModalOpen] = useState(false);
  const [pendingDuplicateItinerary, setPendingDuplicateItinerary] = useState<ItineraryListItem | null>(null);
  const [duplicateLoading, setDuplicateLoading] = useState(false);
  const [showDownload,   setShowDownload]   = useState(false);
  const [exportData,     setExportData]     = useState<Itinerary[]>([]);
  const [exportLoading,  setExportLoading]  = useState(false);
  const [showDeleteAll,  setShowDeleteAll]  = useState(false);
  const [showCounters,   setShowCounters]   = useState(false);
  const [showBulkTC,     setShowBulkTC]     = useState(false);
  const [bulkTCLoading,  setBulkTCLoading]  = useState(false);
  const [activeCategory, setActiveCategory] = useState<"ALL" | "DOM" | "INTL">("ALL");
  const [activeGroupType, setActiveGroupType] = useState<"ALL" | "FIT" | "SCH" | "CLG" | "COR" | "CPL" | "GD">("ALL");
  const [search_query,   setSearchQuery]    = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortKey,        setSortKey]        = useState("quotationDate");
  const [sortDir,        setSortDir]        = useState<"asc" | "desc">("desc");
  const [page,           setPage]           = useState(0);

  // ── Server-paginated table data (only PAGE_SIZE rows, light columns) ──────
  const [items,      setItems]      = useState<ItineraryListItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [pageLoading, setPageLoading] = useState(true);
  const [refreshTick, setRefreshTick] = useState(0);

  // ── Lightweight all-rows list (id + code + createdAt only) — powers the
  //    region/group badge counts, sequential code generation, and the
  //    delete-all date-range preview without ever pulling full rows. ──────
  const [liteAll, setLiteAll] = useState<ItineraryLite[]>([]);

  // Debounce search input so we don't fire a query per keystroke
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search_query), 300);
    return () => clearTimeout(t);
  }, [search_query]);

  // Reset to first page whenever the effective query changes
  useEffect(() => {
    setPage(0);
  }, [debouncedSearch, activeCategory, activeGroupType, sortKey, sortDir]);

  useEffect(() => {
    let cancelled = false;
    setPageLoading(true);
    getItinerariesPage({
      page, pageSize: PAGE_SIZE,
      searchTerm: debouncedSearch,
      category: activeCategory,
      groupType: activeGroupType,
      sortKey, sortDir,
    })
      .then(({ items: pageItems, totalCount: count }) => {
        if (cancelled) return;
        setItems(pageItems);
        setTotalCount(count);
      })
      .catch(() => { if (!cancelled) toast({ title: "Failed to load itineraries", variant: "destructive" }); })
      .finally(() => { if (!cancelled) setPageLoading(false); });
    return () => { cancelled = true; };
  }, [page, debouncedSearch, activeCategory, activeGroupType, sortKey, sortDir, refreshTick, toast]);

  const loadLiteAll = useCallback(async () => {
    try {
      const data = await getAllItinerariesLite();
      setLiteAll(data);
    } catch {
      toast({ title: "Failed to load itinerary counts", variant: "destructive" });
    }
  }, [toast]);

  useEffect(() => { loadLiteAll(); }, [loadLiteAll, refreshTick]);

  /** Re-fetches the current page and the lite badge/count list. */
  const refresh = useCallback(() => {
    setRefreshTick((t) => t + 1);
  }, []);

  const allCodes = useMemo(() => liteAll.map((i) => i.itineraryCode), [liteAll]);

  const openDownloadModal = async () => {
    setExportLoading(true);
    try {
      const data = await getAllItinerariesFull();
      setExportData(data);
      setShowDownload(true);
    } catch {
      toast({ title: "Failed to load itineraries for export", variant: "destructive" });
    } finally {
      setExportLoading(false);
    }
  };

  const requestDuplicate = (id: string) => {
    setPendingDuplicateItinerary(items.find((i) => i.id === id) ?? null);
    setDuplicateModalOpen(true);
  };

  const handleDuplicateConfirm = async (option: DuplicateOption) => {
    if (!pendingDuplicateItinerary?.id) return;
    setDuplicateLoading(true);
    try {
      let codeOverride: string | undefined;
      if (option === "dummy") {
        codeOverride = "DUMMY";
      } else if (option === "same-code") {
        codeOverride = nextSuffixedCode(pendingDuplicateItinerary.itineraryCode);
      } else if (option === "different-code") {
        codeOverride = generateNextSequentialCode(allCodes, pendingDuplicateItinerary.itineraryCode);
      }
      await duplicateItinerary(pendingDuplicateItinerary.id, { itineraryCode: codeOverride });
      refresh();
      toast({ title: option === "dummy" ? "Dummy copy created" : `Duplicated as ${codeOverride}` });
      setDuplicateModalOpen(false);
      setPendingDuplicateItinerary(null);
    } catch {
      toast({ title: "Error duplicating", variant: "destructive" });
    } finally {
      setDuplicateLoading(false);
    }
  };

  const requestDelete = (id: string) => { setPendingDeleteId(id); setShowDeletePwDialog(true); };

  const handleDeleteConfirmed = async () => {
    if (!pendingDeleteId) return;
    setShowDeletePwDialog(false);
    try {
      setActionLoading(pendingDeleteId);
      await deleteItinerary(pendingDeleteId);
      refresh();
      toast({ title: "Deleted" });
    } catch {
      toast({ title: "Error", variant: "destructive" });
    } finally {
      setActionLoading(null);
      setPendingDeleteId(null);
    }
  };

  const handleSort = (col: string) => {
    setSortKey((prev) => {
      if (prev === col) { setSortDir((d) => d === "asc" ? "desc" : "asc"); return col; }
      setSortDir("desc"); return col;
    });
  };

  const handleBulkTCConfirm = async () => {
    setBulkTCLoading(true);
    try {
      const [tcCount] = await Promise.all([
        bulkUpdateTermsConditions(DEFAULT_TERMS_CONDITIONS),
        bulkUpdateCancellationPolicy(DEFAULT_CANCELLATION_POLICY),
      ]);
      toast({ title: `Policies updated for ${tcCount} itinerary(s)` });
      setShowBulkTC(false);
    } catch {
      toast({ title: "Error updating policies", variant: "destructive" });
    } finally {
      setBulkTCLoading(false);
    }
  };

  const domCount  = useMemo(() => liteAll.filter((i) => getCategory(i.itineraryCode) === "DOM").length,  [liteAll]);
  const intlCount = useMemo(() => liteAll.filter((i) => getCategory(i.itineraryCode) === "INTL").length, [liteAll]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const rangeStart = totalCount === 0 ? 0 : page * PAGE_SIZE + 1;
  const rangeEnd = Math.min((page + 1) * PAGE_SIZE, totalCount);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b bg-card py-3 sticky top-0 z-30 shadow-sm">
        <div className="px-4 sm:px-6 flex items-center gap-3">
          <Logo size="lg" />
          <div className="flex-1" />
          <div className="flex items-center bg-muted rounded-full p-1 gap-0.5">
            <button
              onClick={() => navigate("/")}
              className="px-2.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold text-muted-foreground hover:text-foreground transition-all whitespace-nowrap"
            >
              Dashboard
            </button>
            <button className="px-2.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold bg-foreground text-background shadow-sm transition-all whitespace-nowrap">
              <span className="sm:hidden">Itineraries</span>
              <span className="hidden sm:inline">Itinerary Management</span>
            </button>
          </div>
          <button onClick={refresh} className="p-2 rounded-lg hover:bg-muted transition-colors" title="Refresh">
            <RefreshCw className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
      </header>

      <main className="flex-1 px-4 sm:px-6 py-5 sm:py-6">
        <div className="max-w-7xl mx-auto flex flex-col gap-7">

          {/* Controls: search + tabs */}
          <div className="flex flex-col gap-16">

          {/* Top Bar */}
          <div className="flex items-center justify-between gap-4 w-full">

            {/* Section 1: Search + circle buttons */}
            <div className="flex items-center gap-2">
              <div className="relative w-72 sm:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  className="pl-9 h-9 text-sm w-full rounded-full"
                  placeholder="Search…"
                  value={search_query}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {search_query && (
                  <button className="absolute right-3 top-1/2 -translate-y-1/2" onClick={() => setSearchQuery("")}>
                    <X className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>
                )}
              </div>
              <button
                onClick={() => setShowCounters(true)}
                title="Code Sequence Manager"
                className="h-9 w-9 shrink-0 rounded-full border border-violet-300 bg-white text-violet-700 hover:bg-violet-50 hover:border-violet-400 flex items-center justify-center shadow-sm transition-colors"
              >
                <Hash className="h-4 w-4" />
              </button>
              <button
                onClick={() => setShowBulkTC(true)}
                title="Update Terms & Conditions for all itineraries"
                className="h-9 w-9 shrink-0 rounded-full border border-amber-300 bg-white text-amber-700 hover:bg-amber-50 hover:border-amber-400 flex items-center justify-center shadow-sm transition-colors"
              >
                <FileText className="h-4 w-4" />
              </button>
              <button
                onClick={openDownloadModal}
                disabled={exportLoading}
                title="Export"
                className="h-9 w-9 shrink-0 rounded-full border border-border bg-white text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center shadow-sm transition-colors disabled:opacity-60"
              >
                {exportLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              </button>
              <button
                onClick={() => setShowDeleteAll(true)}
                title="Delete All"
                className="h-9 w-9 shrink-0 rounded-full border border-destructive/40 bg-white text-destructive hover:bg-destructive/10 flex items-center justify-center shadow-sm transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            {/* Section 2: Create + Keywords */}
            <div className="flex items-center gap-2 shrink-0">
              <Button variant="outline" className="h-9 gap-1.5 text-xs sm:text-sm px-3 sm:px-4" onClick={() => navigate("/keywords")}>
                <Bookmark className="h-4 w-4 shrink-0" />
                <span className="hidden lg:inline">Keywords Management</span>
                <span className="hidden sm:inline lg:hidden">Keywords</span>
                <span className="sm:hidden">Keys</span>
              </Button>
              <Button className="h-9 gap-1.5 text-xs sm:text-sm px-3 sm:px-4" onClick={() => navigate("/studio")}>
                <Plus className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">Create Itinerary</span>
                <span className="sm:hidden">Create</span>
              </Button>
            </div>
          </div>


          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-6 justify-center">
            {/* Region Tabs */}
            <div className="flex items-center gap-0.5 bg-transparent rounded-full h-11 px-1 shrink-0 border" style={{ borderColor: "#fecc00" }}>
              {(["ALL", "DOM", "INTL"] as const).map((cat) => {
                const count = cat === "ALL" ? liteAll.length : cat === "DOM" ? domCount : intlCount;
                const emoji = cat === "DOM" ? "🏠" : cat === "INTL" ? "✈️" : null;
                const activeCls = cat === "ALL" ? "bg-slate-700 text-white" : cat === "DOM" ? "bg-emerald-600 text-white" : "bg-blue-600 text-white";
                const countCls = cat === "ALL"
                  ? activeCategory === cat ? "bg-black text-[#fecc00]" : "bg-slate-100 text-slate-600"
                  : cat === "DOM"
                  ? activeCategory === cat ? "bg-black text-[#fecc00]" : "bg-emerald-100 text-emerald-700"
                  : activeCategory === cat ? "bg-black text-[#fecc00]" : "bg-blue-100 text-blue-700";
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`flex items-center justify-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-all duration-200 h-7 ${
                      activeCategory === cat ? `${activeCls} shadow-sm` : "text-slate-700 hover:text-slate-900"
                    }`}
                  >
                    {emoji && <span>{emoji}</span>}
                    {cat}
                    <span className={`text-[10px] font-bold px-1 py-0.5 rounded-full ${countCls}`}>{count}</span>
                  </button>
                );
              })}
            </div>

            {/* Group Type Tabs */}
            <div className="flex items-center gap-0.5 bg-transparent rounded-full h-11 px-1 shrink-0 border" style={{ borderColor: "#fecc00" }}>
              {(["ALL", ...GROUP_TYPE_LIST] as const).map((gt) => {
                const regionFiltered = activeCategory === "ALL" ? liteAll : liteAll.filter((i) => getCategory(i.itineraryCode) === activeCategory);
                const count = gt === "ALL" ? regionFiltered.length : regionFiltered.filter((i) => getGroupType(i.itineraryCode) === gt).length;
                const emoji: Record<string, string> = {
                  ALL: "🌐", FIT: "👨‍👩‍👧‍👦", SCH: "🎒", CLG: "🎓", COR: "💼", CPL: "💑", GD: "🚌",
                };
                return (
                  <button
                    key={gt}
                    onClick={() => setActiveGroupType(gt)}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-all duration-200 whitespace-nowrap h-7 ${
                      activeGroupType === gt
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-slate-700 hover:text-slate-900"
                    }`}
                  >
                    <span>{emoji[gt]}</span>
                    {gt}
                    <span className={`text-[10px] font-bold px-1 py-0.5 rounded-full ${
                      activeGroupType === gt ? "bg-black text-[#fecc00]" : "bg-muted-foreground/10 text-muted-foreground"
                    }`}>{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          </div>{/* end controls */}

          {/* Table */}
          {pageLoading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              <ItineraryTable
                items={items} sortKey={sortKey} sortDir={sortDir} onSort={handleSort}
                onView={(id) => navigate(`/preview/${id}`)}
                onEdit={(id) => navigate(`/studio/${id}`)}
                onDuplicate={requestDuplicate}
                onDelete={requestDelete}
                actionLoading={actionLoading}
              />

              {/* Pagination */}
              <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground px-1">
                <span>
                  {totalCount === 0 ? "0 results" : `Showing ${rangeStart}–${rangeEnd} of ${totalCount}`}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline" size="sm" disabled={page === 0}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                  >
                    <ChevronLeft className="h-3.5 w-3.5 mr-1" /> Previous
                  </Button>
                  <span className="text-xs font-medium">Page {page + 1} of {totalPages}</span>
                  <Button
                    variant="outline" size="sm" disabled={page + 1 >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next <ChevronRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      {/* Modals */}
      <DownloadModal  open={showDownload}  onClose={() => setShowDownload(false)}  itineraries={exportData} />
      <DeleteAllModal open={showDeleteAll} onClose={() => setShowDeleteAll(false)} onDeleted={refresh} itineraries={liteAll} />
      <PasswordDialog
        open={showDeletePwDialog}
        onClose={() => { setShowDeletePwDialog(false); setPendingDeleteId(null); }}
        onSuccess={handleDeleteConfirmed}
        title="Delete Itinerary"
        description="Enter the administrator password to confirm deletion. This cannot be undone."
      />
      <DuplicateModal
        open={duplicateModalOpen}
        onClose={() => { setDuplicateModalOpen(false); setPendingDuplicateItinerary(null); }}
        onConfirm={handleDuplicateConfirm}
        itinerary={pendingDuplicateItinerary}
        allCodes={allCodes}
        loading={duplicateLoading}
      />
      <CounterManagerModal open={showCounters} onClose={() => setShowCounters(false)} />
      <BulkTCModal
        open={showBulkTC}
        onClose={() => setShowBulkTC(false)}
        count={liteAll.length}
        onConfirm={handleBulkTCConfirm}
        loading={bulkTCLoading}
      />
    </div>
  );
};

export default ManagementPage;
