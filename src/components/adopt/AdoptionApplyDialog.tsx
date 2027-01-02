"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Download, HeartHandshake } from "lucide-react";
import { GlassActionButton, GlassButton } from "@/components/liquid-glass";
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from "@/components/liquid-glass/glass-dialog";
import { toast } from "@/components/liquid-glass/glass-toast";

interface AdoptionApplyDialogProps {
  animalId: string;
  animalName: string;
  species: "dog" | "cat" | "rabbit" | "bird";
}

export function AdoptionApplyDialog({ animalId, animalName, species }: AdoptionApplyDialogProps) {
  const [open, setOpen] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [applicantName, setApplicantName] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState("");
  const [hasPriorPets, setHasPriorPets] = useState(false);
  const [hasNettedWindows, setHasNettedWindows] = useState(false);
  const [notes, setNotes] = useState("");

  const submitAdoption = async () => {
    if (!applicantName.trim() || phone.trim().length < 6 || !area.trim()) {
      toast.error("Please fill in your name, phone number, and district/area.");
      throw new Error("Missing required fields");
    }
    const res = await fetch("/api/adoptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        animalId,
        applicantName: applicantName.trim(),
        phone: phone.trim(),
        area: area.trim(),
        hasPriorPets,
        hasNettedWindows: species === "cat" ? hasNettedWindows : undefined,
        notes: notes.trim() || undefined,
      }),
    });
    const data = (await res.json()) as { id?: string; pdfUrl?: string; error?: string };
    if (!res.ok || !data.pdfUrl) {
      toast.error(data.error || "Could not submit application. Please check your details.");
      throw new Error(data.error || "Submission failed");
    }
    setPdfUrl(data.pdfUrl);
    toast.success("Application submitted", {
      description: `Your branded adoption agreement PDF for ${animalName} is ready.`,
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitAdoption().catch(() => {});
  };

  return (
    <>
      <GlassButton
        material="tinted"
        onClick={() => {
          setPdfUrl(null);
          setOpen(true);
        }}
        className="min-h-11 w-full justify-center bg-emerald-700 text-white hover:bg-emerald-800 sm:w-auto dark:bg-emerald-600"
      >
        <HeartHandshake className="size-4" />
        Apply to adopt {animalName}
      </GlassButton>

      <GlassDialog open={open} onOpenChange={setOpen}>
        <GlassDialogContent className="max-w-md">
          <GlassDialogTitle>Adopt {animalName}</GlassDialogTitle>
          <GlassDialogDescription>
            Submit your responsible adoption request to generate a PawNir agreement PDF.
          </GlassDialogDescription>

          {pdfUrl ? (
            <div className="mt-4 space-y-4 rounded-2xl border border-emerald-600/30 bg-emerald-600/10 p-4 text-sm">
              <div className="flex items-start gap-2.5 text-emerald-900 dark:text-emerald-200">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
                <p className="font-medium">
                  Application recorded! Download your PawNir-branded agreement PDF below.
                </p>
              </div>
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                <Download className="size-4" /> Download Adoption PDF
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-3 max-h-[60vh] space-y-3 overflow-y-auto pr-1">
              <input
                required
                value={applicantName}
                onChange={(e) => setApplicantName(e.target.value)}
                placeholder="Full name"
                className="min-h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm outline-none focus:border-emerald-600"
              />
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone number (e.g. 01XXXXXXXXX)"
                className="min-h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm outline-none focus:border-emerald-600"
              />
              <input
                required
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="Area & district (e.g. Dhanmondi, Dhaka)"
                className="min-h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm outline-none focus:border-emerald-600"
              />
              <label className="flex items-center gap-2.5 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={hasPriorPets}
                  onChange={(e) => setHasPriorPets(e.target.checked)}
                  className="size-4 accent-emerald-600"
                />
                I have cared for a pet before
              </label>
              {species === "cat" && (
                <label className="flex items-center gap-2.5 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={hasNettedWindows}
                    onChange={(e) => setHasNettedWindows(e.target.checked)}
                    className="size-4 accent-emerald-600"
                  />
                  My windows and balcony are safely netted
                </label>
              )}
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Briefly describe your home and routine (optional)"
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600"
              />
              <div className="pt-1">
                <GlassActionButton
                  size="lg"
                  material="tinted"
                  pendingLabel="Submitting"
                  successLabel="PDF Ready"
                  errorLabel="Check details"
                  resetAfter={2500}
                  onAction={submitAdoption}
                  className="bg-emerald-700 text-white dark:bg-emerald-600"
                >
                  Submit Request
                </GlassActionButton>
              </div>
            </form>
          )}

          <GlassDialogFooter>
            <GlassDialogClose className="w-full">Close</GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </>
  );
}
