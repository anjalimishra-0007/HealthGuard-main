"use client"

import { useEffect, useState } from "react"
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useUserProfile } from "@/lib/hooks/useUserProfile"

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"] as const
const UNSET_BLOOD_TYPE = "__unset__"

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "U"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function ProfileAccountSettings() {
  const { profile, loading, error, updateProfile, refetch } = useUserProfile()
  const [fullName, setFullName] = useState("")
  const [bloodType, setBloodType] = useState<string>(UNSET_BLOOD_TYPE)
  const [hasChanges, setHasChanges] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null)

  useEffect(() => {
    if (!profile) return
    setFullName(profile.fullName)
    setBloodType(profile.bloodType ?? UNSET_BLOOD_TYPE)
    setHasChanges(false)
  }, [profile])

  const handleSave = async () => {
    if (!profile) return
    const trimmedName = fullName.trim()
    if (!trimmedName) {
      setSaveError("Full name is required.")
      setSaveSuccess(null)
      return
    }
    if (trimmedName.length > 100) {
      setSaveError("Full name must be 100 characters or fewer.")
      setSaveSuccess(null)
      return
    }
    const nextBloodType = bloodType === UNSET_BLOOD_TYPE ? null : bloodType
    if (nextBloodType && !BLOOD_TYPES.includes(nextBloodType as (typeof BLOOD_TYPES)[number])) {
      setSaveError("Please select a valid blood type.")
      setSaveSuccess(null)
      return
    }

    try {
      setSaving(true)
      setSaveError(null)
      setSaveSuccess(null)
      await updateProfile({
        name: trimmedName,
        blood_type: nextBloodType,
      })
      setHasChanges(false)
      setSaveSuccess("Profile changes saved.")
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Failed to save profile changes.")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8 flex items-center justify-center gap-2 text-sm text-muted-foreground" role="status">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading profile...
        </CardContent>
      </Card>
    )
  }

  if (error || !profile) {
    return (
      <Card>
        <CardContent className="py-6 space-y-3" role="alert">
          <div className="flex items-start gap-2 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
            <span>{error ?? "Sign in to view and edit your profile settings."}</span>
          </div>
          {error && (
            <Button variant="outline" size="sm" onClick={() => void refetch()} className="bg-transparent">
              Retry
            </Button>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border-2 border-primary/20">
              {profile.imageUrl ? (
                <img src={profile.imageUrl} alt={fullName || "Profile"} className="w-full h-full object-cover" />
              ) : (
                <div className="text-xl font-bold text-primary">{getInitials(fullName)}</div>
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">{profile.fullName || "Account"}</p>
              <p className="text-xs text-muted-foreground">{profile.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="profile-full-name" className="block text-sm font-medium mb-2">
                Full Name
              </label>
              <Input
                id="profile-full-name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value)
                  setHasChanges(true)
                  setSaveError(null)
                  setSaveSuccess(null)
                }}
                maxLength={100}
              />
            </div>

            <div>
              <label htmlFor="profile-blood-type" className="block text-sm font-medium mb-2">
                Blood Type
              </label>
              <Select
                value={bloodType}
                onValueChange={(value) => {
                  setBloodType(value)
                  setHasChanges(true)
                  setSaveError(null)
                  setSaveSuccess(null)
                }}
              >
                <SelectTrigger id="profile-blood-type">
                  <SelectValue placeholder="Not set" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={UNSET_BLOOD_TYPE}>Not set</SelectItem>
                  {BLOOD_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label htmlFor="profile-email" className="block text-sm font-medium mb-2">
              Email Address
            </label>
            <Input id="profile-email" type="email" value={profile.email} disabled readOnly />
            <p className="mt-1 text-xs text-muted-foreground">
              Your email address, avatar, and account security settings are managed by your sign-in provider.
            </p>
          </div>

          {saveError && (
            <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive" role="alert">
              <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>{saveError}</span>
            </div>
          )}

          {saveSuccess && (
            <div className="flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300" role="status">
              <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
              <span>{saveSuccess}</span>
            </div>
          )}

          <Button
            type="button"
            onClick={() => void handleSave()}
            disabled={!hasChanges || saving}
            className="w-full"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
