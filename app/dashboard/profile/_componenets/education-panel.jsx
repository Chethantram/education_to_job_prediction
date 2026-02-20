"use client";

import { useState } from "react";
import { PlusCircle, Pencil, Trash2, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { degreeSpecializations } from "@/lib/constants";

/**
 * @typedef {Object} EducationRecord
 * @property {string} id
 * @property {string} degree
 * @property {string} specialization
 * @property {string} university
 * @property {number} cgpa
 * @property {number} yearOfCompletion
 */

const emptyForm = {
  degree: "",
  specialization: "",
  university: "",
  cgpa: 0,
  yearOfCompletion: new Date().getFullYear(),
};

function getDegreeLabel(degree) {
  const lower = degree?.toLowerCase() ?? "";
  if (
    lower.includes("masters") ||
    lower.includes("m.sc") ||
    lower.includes("m.tech") ||
    lower.includes("mba")
  ) {
    return "MASTERS DEGREE";
  }
  if (lower.includes("phd") || lower.includes("doctor")) {
    return "DOCTORAL DEGREE";
  }
  if (lower.includes("diploma")) {
    return "DIPLOMA";
  }
  return "BACHELORS DEGREE";
}

export function EducationPanel({ records, onAdd, onEdit, onDelete }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  function openAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  }

  function openEdit(record) {
    setEditingId(record.id);
    setForm({
      degree: record.degree,
      specialization: record.specialization,
      university: record.university,
      cgpa: record.cgpa,
      yearOfCompletion: record.yearOfCompletion,
    });
    setDialogOpen(true);
  }

  function handleSubmit() {
    if (!form.degree || !form.specialization || !form.university) return;
    if (editingId) {
      onEdit(editingId, form);
    } else {
      onAdd(form);
    }
    setDialogOpen(false);
    setForm(emptyForm);
    setEditingId(null);
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Saved Education Card */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-foreground">
            Saved Education
          </h3>
          <button
            onClick={openAdd}
            className="text-primary transition-colors hover:text-primary/80"
            aria-label="Add education record"
          >
            <PlusCircle className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          {records.map((record) => (
            <div
              key={record.id}
              className="group relative rounded-lg border border-border bg-background p-4 transition-shadow hover:shadow-sm"
            >
              <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <button
                  onClick={() => openEdit(record)}
                  className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label={`Edit ${record.specialization}`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => onDelete(record.id)}
                  className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                  aria-label={`Delete ${record.specialization}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                {getDegreeLabel(record.degree)}
              </span>
              <p className="mt-1 text-sm font-bold text-foreground">
                {record.degree} {record.specialization}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {record.university} &bull; {record.yearOfCompletion}
              </p>
              {record.cgpa > 0 && (
                <p className="mt-0.5 text-xs text-muted-foreground">
                  CGPA: {record.cgpa.toFixed(2)}
                </p>
              )}
            </div>
          ))}

          <button
            onClick={openAdd}
            className="flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border py-3 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <span>+</span> Add New Record
          </button>
        </div>
      </div>

      {/* ML Tip Card */}
      <div className="rounded-xl bg-accent p-5">
        <div className="flex items-start gap-3">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div>
            <h4 className="text-sm font-bold text-primary">ML Accuracy Tip</h4>
            <p className="mt-1.5 text-xs leading-relaxed text-secondary-foreground">
              Adding detailed course lists and GPA information can increase the
              precision of your job role predictions by up to 35%.
            </p>
          </div>
        </div>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-120">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit Education Record" : "Add Education Record"}
            </DialogTitle>
            <DialogDescription>
              {editingId
                ? "Update the details of this education record."
                : "Fill in the details of your education."}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div className="flex flex-col gap-2">
              {" "}
              <Label htmlFor="degree">Degree</Label>{" "}
              <Select
                value={form.degree}
                onValueChange={(val) => {
                  setForm({ ...form, degree: val, specialization: "" });
                }}
              >
                {" "}
                <SelectTrigger className="bg-input w-full">
                  {" "}
                  <SelectValue placeholder="Select your degree" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  {Object.keys(degreeSpecializations).map((degree) => (
                    <SelectItem key={degree} value={degree}>
                      {" "}
                      {degree}{" "}
                    </SelectItem>
                  ))}{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            {/* Specialization */}{" "}
            <div className="flex flex-col gap-2">
              {" "}
              <Label htmlFor="specialization">Specialization</Label>{" "}
              <Select
                value={form.specialization}
                onValueChange={(val) =>
                  setForm({ ...form, specialization: val })
                }
                disabled={!form.degree}
              >
                {" "}
                <SelectTrigger className="bg-input w-full">
                  {" "}
                  <SelectValue placeholder="Select specialization" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  {form.degree &&
                    degreeSpecializations[form.degree]?.map((spec) => (
                      <SelectItem key={spec} value={spec}>
                        {" "}
                        {spec}{" "}
                      </SelectItem>
                    ))}{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="university">University</Label>
              <Input
                id="university"
                placeholder="e.g., Tech Institute of California"
                value={form.university}
                onChange={(e) =>
                  setForm({ ...form, university: e.target.value })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="cgpa">CGPA</Label>
                <Input
                  id="cgpa"
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  placeholder="e.g., 8.50"
                  value={form.cgpa || ""}
                  onChange={(e) =>
                    setForm({ ...form, cgpa: parseFloat(e.target.value) || 0 })
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="yearOfCompletion">Year of Completion</Label>
                <Input
                  id="yearOfCompletion"
                  type="number"
                  min="1950"
                  max="2030"
                  placeholder="e.g., 2024"
                  value={form.yearOfCompletion || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      yearOfCompletion: parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {editingId ? "Update" : "Add Record"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
