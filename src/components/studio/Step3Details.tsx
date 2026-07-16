import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText } from "lucide-react"; // ✅ import the icon
import type { Step3FormData } from "@/types/itinerary";

interface Step3DetailsProps {
  data: Step3FormData;
  onChange: (data: Step3FormData) => void;
  onPrevious: () => void;
  onNext: () => void;
}

const DEFAULT_NOTES = [
  "Standard hotel check-in and check-out times are 12 PM and 10 AM, respectively.",
  "This quote is based on the base category of the rooms. Rooms are subject to availability and will be blocked only after confirmation. In case of non-availability, similar category hotels will be provided.",
  "Only groups arriving after 7:30 AM are eligible for early morning check-in, which may be offered in either cleaned or uncleaned rooms.",
  "We are not responsible for weather or climate conditions.",
  "Any services or sightseeing outside the agreed itinerary will be charged additionally."
];

export const Step3Details = ({
  data,
  onChange,
  onPrevious,
  onNext,
}: Step3DetailsProps) => {
  const [enableNotes, setEnableNotes] = useState(data.notes.length > 0);

  const updateField = <K extends keyof Step3FormData>(key: K, value: Step3FormData[K]) => {
    onChange({ ...data, [key]: value });
  };

  const notesValue = enableNotes
    ? data.notes.length === 0
      ? DEFAULT_NOTES
      : data.notes
    : [];

  return (
    <div className="space-y-8">
      {/* Notes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" /> Notes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 mb-2">
            <input
              type="checkbox"
              checked={enableNotes}
              onChange={(e) => {
                const checked = e.target.checked;
                setEnableNotes(checked);
                if (checked && data.notes.length === 0) {
                  // Prefill default notes when enabling
                  updateField("notes", DEFAULT_NOTES);
                }
                if (!checked) {
                  // Clear notes if disabled
                  updateField("notes", []);
                }
              }}
              className="w-4 h-4"
            />
            <Label className="mb-0">Enable Notes</Label>
          </div>

          {enableNotes && (
            <div className="space-y-2">
              <Label htmlFor="notes">Additional notes</Label>
              <Textarea
                id="notes"
                placeholder="Add notes (one per line)"
                rows={6}
                value={notesValue.join("\n")}
                onChange={(e) =>
                  updateField("notes", e.target.value.split("\n"))
                }
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Inclusions & Exclusions */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Inclusions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="text-success">✓</span> Inclusions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="inclusions">One per line</Label>
              <Textarea
                id="inclusions"
                placeholder={`Private Vehicle\nDriver Allowance\nParking & Toll\nAccommodation\nBreakfast & Dinner\nSightseeing tickets`}
                rows={12}
                value={data.inclusions.join("\n")}
                onChange={(e) =>
                  updateField("inclusions", e.target.value.split("\n"))
                }
              />
              <p className="text-xs text-muted-foreground">
                Enter one item per line
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Exclusions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="text-destructive">✕</span> Exclusions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="exclusions">One per line</Label>
              <Textarea
                id="exclusions"
                placeholder={`GST 5%\nPersonal Expenses\nAirfare / Train fare\nLunch\nMonument fees`}
                rows={12}
                value={data.exclusions.join("\n")}
                onChange={(e) =>
                  updateField("exclusions", e.target.value.split("\n"))
                }
              />
              <p className="text-xs text-muted-foreground">
                Enter one item per line
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrevious}>
          Previous
        </Button>
        <Button onClick={onNext}>Next</Button>
      </div>
    </div>
  );
};
