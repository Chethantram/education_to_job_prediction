"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Lock } from "lucide-react"

export function PersonalInfoForm({
    name,
    email,
    summary,
    onNameChange,
    onSummaryChange,
    onSave,
    onDiscard,
}) {
    return (
        <div className="rounded-xl border border-border bg-card p-6">
            <h3 className="text-lg font-bold text-foreground">Personal Information</h3>

            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                    <Label htmlFor="fullName" className="text-sm font-semibold text-foreground">
                        Full Name
                    </Label>
                    <Input
                        id="fullName"
                        value={name}
                        onChange={(e) => onNameChange(e.target.value)}
                        placeholder="Enter your full name"
                    />
                </div>
                <div className="flex flex-col gap-2">
                    <Label htmlFor="email" className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                        Email Address <Lock className="h-3 w-3" />
                    </Label>
                    <Input
                        id="email"
                        value={email}
                        disabled
                        className="bg-muted text-muted-foreground"
                    />
                </div>
            </div>

            <div className="mt-6 flex flex-col gap-2">
                <Label htmlFor="summary" className="text-sm font-semibold text-foreground">
                    Education Summary (Optional)
                </Label>
                <Textarea
                    id="summary"
                    value={summary}
                    onChange={(e) => onSummaryChange(e.target.value)}
                    placeholder="Summarize your key academic achievements and technical stack..."
                    className="min-h-30 resize-y"
                />
                <p className="text-xs text-muted-foreground">
                    This summary helps our ML model understand your unique profile better.
                </p>
            </div>

            <div className="mt-6 flex items-center justify-center gap-3 border-t border-border pt-6">
                <Button variant="outline" onClick={onDiscard}>
                    Discard
                </Button>
                <Button onClick={onSave}>
                    Save Changes
                </Button>
            </div>
        </div>
    )
}
