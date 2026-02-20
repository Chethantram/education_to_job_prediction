"use client"

import { useRef } from "react"
import { Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import Loader from "@/components/Loader"

export function ProfileHeader({ name, photoUrl, onPhotoChange }) {
    const fileInputRef = useRef(null)
    

    return (
        <div className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center gap-6">
                <div className="relative">
                    <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-[#f5d0c0]">
                        {photoUrl ? (
                            <img
                                src={photoUrl || "/placeholder.svg"}
                                alt={`${name}'s profile photo`}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <svg
                                viewBox="0 0 40 40"
                                className="h-10 w-10 text-[#e8a888]"
                                fill="currentColor"
                            >
                                <rect x="12" y="8" width="16" height="12" rx="2" />
                                <rect x="14" y="22" width="12" height="14" rx="1" />
                            </svg>
                        )}
                    </div>
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
                        aria-label="Change profile photo"
                    >
                        <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                            const file = e.target.files?.[0]
                            if (file) onPhotoChange(file)
                        }}
                    />
                </div>

                <div className="flex-1">
                    <h2 className="text-xl font-bold text-foreground">{name.charAt(0).toUpperCase() + name.slice(1)}</h2>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                        Last updated: Oct 24, 2023
                    </p>
                    <Button
                        variant="outline"
                        size="sm"
                        className="mt-3 bg-transparent"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        Change Profile Photo
                    </Button>
                </div>
            </div>
        </div>
    )
}
