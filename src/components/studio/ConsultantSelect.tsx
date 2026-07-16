/**
 * ConsultantSelect
 *
 * A self-contained dropdown that:
 *  - Lists all consultants stored in Firestore
 *  - Lets the user add a new consultant (name + phone) inline
 *  - Lets the user edit an existing consultant inline
 *  - Auto-fills phone when a name is selected
 *  - Calls onChange({ name, phone }) whenever the selection changes
 */

import { useEffect, useState } from "react";
import { Check, ChevronDown, Pencil, Plus, X, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  getConsultants,
  createConsultant,
  updateConsultant,
  deleteConsultant,
  type Consultant,
} from "@/lib/consultantService";

interface ConsultantSelectProps {
  /** Currently selected consultant name */
  selectedName: string;
  /** Currently selected consultant phone */
  selectedPhone: string;
  /** Called whenever selection or edits change */
  onChange: (name: string, phone: string) => void;
}

type Mode = "list" | "add" | "edit";

export const ConsultantSelect = ({
  selectedName,
  selectedPhone,
  onChange,
}: ConsultantSelectProps) => {
  const [open, setOpen] = useState(false);
  const [consultants, setConsultants] = useState<Consultant[]>([]);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<Mode>("list");
  const [saving, setSaving] = useState(false);

  // Form state for add / edit
  const [formName, setFormName] = useState("");
  const [formPhone, setFormPhone] = useState("+91 ");
  const [editingId, setEditingId] = useState<string | null>(null);

  // Confirm-delete state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getConsultants();
      setConsultants(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSelect = (c: Consultant) => {
    onChange(c.name, c.phone);
    setOpen(false);
    setMode("list");
  };

  const startAdd = () => {
    setFormName("");
    setFormPhone("+91 ");
    setEditingId(null);
    setMode("add");
  };

  const startEdit = (c: Consultant, e: React.MouseEvent) => {
    e.stopPropagation();
    setFormName(c.name);
    setFormPhone(c.phone);
    setEditingId(c.id);
    setMode("edit");
  };

  const cancelForm = () => {
    setMode("list");
    setFormName("");
    setFormPhone("+91 ");
    setEditingId(null);
  };

  const handleDelete = async (c: Consultant, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirmDeleteId !== c.id) {
      setConfirmDeleteId(c.id);
      return;
    }
    setDeleting(true);
    try {
      await deleteConsultant(c.id);
      setConsultants((prev) => prev.filter((x) => x.id !== c.id));
    } finally {
      setDeleting(false);
      setConfirmDeleteId(null);
    }
  };

  const handleSave = async () => {
    if (!formName.trim() || !formPhone.trim()) return;
    setSaving(true);
    try {
      if (mode === "add") {
        const created = await createConsultant({
          name: formName.trim(),
          phone: formPhone.trim(),
        });
        setConsultants((prev) =>
          [...prev, created].sort((a, b) => a.name.localeCompare(b.name))
        );
        onChange(created.name, created.phone);
      } else if (mode === "edit" && editingId) {
        await updateConsultant(editingId, {
          name: formName.trim(),
          phone: formPhone.trim(),
        });
        setConsultants((prev) =>
          prev
            .map((c) =>
              c.id === editingId
                ? { ...c, name: formName.trim(), phone: formPhone.trim() }
                : c
            )
            .sort((a, b) => a.name.localeCompare(b.name))
        );
        // If the currently selected consultant was edited, update parent too
        if (selectedName === consultants.find((c) => c.id === editingId)?.name) {
          onChange(formName.trim(), formPhone.trim());
        }
      }
      cancelForm();
      setOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const displayLabel = selectedName ? selectedName : "Select consultant…";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm hover:bg-muted transition-colors"
        >
          <span className={selectedName ? "text-foreground" : "text-muted-foreground"}>
            {displayLabel}
          </span>
          <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 ml-2" />
        </button>
      </PopoverTrigger>

      <PopoverContent className="w-80 p-0" align="start">
        {/* ── Add / Edit form ── */}
        {(mode === "add" || mode === "edit") && (
          <div className="p-4 space-y-3">
            <p className="text-sm font-semibold">
              {mode === "add" ? "Add new consultant" : "Edit consultant"}
            </p>
            <div className="space-y-1">
              <Label className="text-xs">Name</Label>
              <Input
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="Consultant name"
                autoFocus
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Mobile number</Label>
              <Input
                value={formPhone}
                onChange={(e) => setFormPhone(e.target.value)}
                placeholder="+91 XXXXX XXXXX"
              />
            </div>
            <div className="flex gap-2 pt-1">
              <Button
                size="sm"
                className="flex-1"
                disabled={!formName.trim() || !formPhone.trim() || saving}
                onClick={handleSave}
              >
                {saving && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
                Save
              </Button>
              <Button size="sm" variant="outline" onClick={cancelForm}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* ── List ── */}
        {mode === "list" && (
          <>
            {loading ? (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : consultants.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No consultants yet.
              </p>
            ) : (
              <ul className="max-h-52 overflow-y-auto divide-y text-sm">
                {consultants.map((c) => {
                  const isSelected = c.name === selectedName;
                  return (
                    <li
                      key={c.id}
                      onClick={() => handleSelect(c)}
                      onMouseLeave={() => setConfirmDeleteId(null)}
                      className="flex items-center gap-2 px-3 py-2.5 cursor-pointer hover:bg-muted transition-colors"
                    >
                      <Check
                        className={`h-4 w-4 shrink-0 ${isSelected ? "text-primary" : "invisible"}`}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{c.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{c.phone}</p>
                      </div>
                      <button
                        onClick={(e) => startEdit(c, e)}
                        className="text-muted-foreground hover:text-foreground transition-colors shrink-0"
                        aria-label="Edit"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(c, e)}
                        disabled={deleting && confirmDeleteId === c.id}
                        className={`shrink-0 transition-colors ${
                          confirmDeleteId === c.id
                            ? "text-destructive font-semibold text-xs"
                            : "text-muted-foreground hover:text-destructive"
                        }`}
                        aria-label="Delete"
                        title={confirmDeleteId === c.id ? "Click again to confirm" : "Delete"}
                      >
                        {confirmDeleteId === c.id ? (
                          deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <span className="text-[10px] leading-none">confirm?</span>
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {/* Add new */}
            <div className="border-t p-2">
              <button
                onClick={startAdd}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-primary hover:bg-muted transition-colors"
              >
                <Plus className="h-4 w-4" />
                Add new consultant
              </button>
            </div>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
};