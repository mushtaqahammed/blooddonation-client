"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Droplet,
  ImageUp,
  Loader2,
  LockKeyhole,
  Mail,
  MapPin,
  MapPinned,
  Trash2,
  UserPlus,
  UserRound,
} from "lucide-react"

import { AuthField } from "@/components/auth/auth-field"
import { AuthRoleSelector } from "@/components/auth/auth-role-selector"
import { AuthSelectField } from "@/components/auth/auth-select-field"
import { Button } from "@/components/ui/button"
import { UserAvatar } from "@/components/user-avatar"
import { apiUrl } from "@/lib/api"
import { signUp } from "@/lib/auth-client"
import { BLOOD_GROUPS, isBloodGroup } from "@/lib/blood-groups"
import {
  districts,
  getUpazilasByDistrict,
  isDistrictId,
  isUpazilaInDistrict,
} from "@/lib/bangladesh-geo"
import {
  isPublicSignupRole,
  type UserRole,
} from "@/lib/roles"

const MAX_AVATAR_BYTES = 5 * 1024 * 1024
const ALLOWED_AVATAR_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]

const bloodGroupOptions = [
  { value: "", label: "Select blood group" },
  ...BLOOD_GROUPS.map((group) => ({ value: group, label: group })),
]

const districtOptions = [
  { value: "", label: "Select district" },
  ...districts.map((district) => ({
    value: district.id,
    label: district.name,
  })),
]

type AuthErrorLike = {
  code?: string
  message?: string
  status?: number
}

function getSignUpErrorMessage(error: AuthErrorLike): string {
  const code = error.code?.toUpperCase()
  const message = error.message ?? ""

  if (
    code === "ADMIN_REGISTRATION_FORBIDDEN" ||
    code === "ROLE_NOT_ALLOWED"
  ) {
    return (
      message ||
      "Admin accounts cannot be registered publicly. Please choose Donor or Volunteer."
    )
  }

  if (
    code === "USER_ALREADY_EXISTS" ||
    code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" ||
    error.status === 409 ||
    (error.status === 422 && /exists/i.test(message))
  ) {
    return "An account with this email address already exists."
  }

  if (code === "PASSWORD_TOO_SHORT" || code === "PASSWORD_TOO_LONG") {
    return message || "Please choose a valid password."
  }

  if (code === "INVALID_EMAIL" || code === "INVALID_EMAIL_FORMAT") {
    return "Please enter a valid email address."
  }

  if (
    code === "VALIDATION_ERROR" ||
    code === "MISSING_FIELD" ||
    code === "INVALID_LOCATION"
  ) {
    return message || "Please check your details and try again."
  }

  if (
    (error.status ?? 0) >= 500 ||
    code === "FAILED_TO_CREATE_USER" ||
    code === "FAILED_TO_CREATE_SESSION"
  ) {
    return "Something went wrong on the server. Please try again later."
  }

  return message || "Unable to create your account. Please try again."
}

const SignUpPage = () => {
  const router = useRouter()
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)
  const [selectedRole, setSelectedRole] = React.useState<UserRole>("donor")
  const [status, setStatus] = React.useState<
    "idle" | "submitting" | "success"
  >("idle")
  const submitLockRef = React.useRef(false)
  const isSubmitting = status === "submitting"
  const isSuccess = status === "success"
  const isBusy = status !== "idle"

  const [name, setName] = React.useState("")
  const [bloodGroup, setBloodGroup] = React.useState("")
  const [districtId, setDistrictId] = React.useState("")
  const [upazilaId, setUpazilaId] = React.useState("")

  const [avatarPreview, setAvatarPreview] = React.useState<string | null>(null)
  const [avatarUrl, setAvatarUrl] = React.useState<string | null>(null)
  const [avatarFileName, setAvatarFileName] = React.useState<string | null>(null)
  const [avatarError, setAvatarError] = React.useState<string | null>(null)
  const [uploadProgress, setUploadProgress] = React.useState<number | null>(
    null
  )
  const [isUploadingAvatar, setIsUploadingAvatar] = React.useState(false)

  const avatarInputRef = React.useRef<HTMLInputElement>(null)
  const avatarPreviewRef = React.useRef<string | null>(null)
  const uploadRequestRef = React.useRef<XMLHttpRequest | null>(null)

  const setAvatarPreviewUrl = React.useCallback((url: string | null) => {
    if (avatarPreviewRef.current) {
      URL.revokeObjectURL(avatarPreviewRef.current)
    }
    avatarPreviewRef.current = url
    setAvatarPreview(url)
  }, [])

  React.useEffect(() => {
    return () => {
      if (avatarPreviewRef.current) {
        URL.revokeObjectURL(avatarPreviewRef.current)
      }
      const request = uploadRequestRef.current
      if (request) {
        uploadRequestRef.current = null
        request.abort()
      }
    }
  }, [])

  const upazilaOptions = React.useMemo(() => {
    if (!districtId) {
      return [{ value: "", label: "Select district first" }]
    }

    return [
      { value: "", label: "Select upazila" },
      ...getUpazilasByDistrict(districtId).map((upazila) => ({
        value: upazila.id,
        label: upazila.name,
      })),
    ]
  }, [districtId])

  function cancelPendingUpload() {
    const request = uploadRequestRef.current
    if (!request) {
      return
    }
    uploadRequestRef.current = null
    request.abort()
  }

  function clearAvatarSelection() {
    cancelPendingUpload()
    setAvatarPreviewUrl(null)
    setAvatarUrl(null)
    setAvatarFileName(null)
    setAvatarError(null)
    setUploadProgress(null)
    setIsUploadingAvatar(false)
  }

  function startAvatarUpload(file: File) {
    const formData = new FormData()
    formData.append("image", file)

    const request = new XMLHttpRequest()
    uploadRequestRef.current = request

    request.open("POST", apiUrl("/api/uploads/profile-image"))

    request.upload.onprogress = (event) => {
      if (uploadRequestRef.current !== request) {
        return
      }
      if (event.lengthComputable) {
        setUploadProgress(Math.round((event.loaded / event.total) * 100))
      }
    }

    request.onload = () => {
      if (uploadRequestRef.current !== request) {
        return
      }
      uploadRequestRef.current = null
      setIsUploadingAvatar(false)

      let payload: { url?: string; error?: string } | null = null
      try {
        payload = JSON.parse(request.responseText) as {
          url?: string
          error?: string
        }
      } catch {
        payload = null
      }

      if (request.status >= 200 && request.status < 300 && payload?.url) {
        setAvatarUrl(payload.url)
        setUploadProgress(100)
      } else {
        setAvatarUrl(null)
        setUploadProgress(null)
        setAvatarError(
          payload?.error || "Image upload failed. Please try again."
        )
      }
    }

    request.onerror = () => {
      if (uploadRequestRef.current !== request) {
        return
      }
      uploadRequestRef.current = null
      setIsUploadingAvatar(false)
      setAvatarUrl(null)
      setUploadProgress(null)
      setAvatarError(
        "Unable to upload the image. Please check your connection and try again."
      )
    }

    request.onabort = () => {
      if (uploadRequestRef.current !== request) {
        return
      }
      uploadRequestRef.current = null
      setIsUploadingAvatar(false)
      setUploadProgress(null)
    }

    setIsUploadingAvatar(true)
    setUploadProgress(0)
    request.send(formData)
  }

  function handleAvatarChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null
    setAvatarError(null)

    if (!file) {
      clearAvatarSelection()
      return
    }

    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      event.target.value = ""
      clearAvatarSelection()
      setAvatarError("Only JPG, PNG, WebP and GIF images are supported.")
      return
    }

    if (file.size > MAX_AVATAR_BYTES) {
      event.target.value = ""
      clearAvatarSelection()
      setAvatarError("Images must be 5 MB or smaller.")
      return
    }

    cancelPendingUpload()
    setAvatarUrl(null)
    setAvatarFileName(file.name)
    setUploadProgress(0)
    setAvatarPreviewUrl(URL.createObjectURL(file))
    startAvatarUpload(file)
  }

  function handleRemoveAvatar() {
    clearAvatarSelection()
    if (avatarInputRef.current) {
      avatarInputRef.current.value = ""
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitLockRef.current) {
      return
    }
    setErrorMessage(null)

    const formData = new FormData(event.currentTarget)
    const data = {
      name: String(formData.get("name") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim().toLowerCase(),
      password: String(formData.get("password") ?? ""),
      callbackURL: "/dashboard",
    }

    if (!data.name) {
      setErrorMessage("Please enter your full name.")
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      setErrorMessage("Please enter a valid email address.")
      return
    }

    if (!isPublicSignupRole(selectedRole)) {
      setErrorMessage(
        "Admin accounts cannot be registered publicly. Please choose Donor or Volunteer."
      )
      return
    }

    if (!isBloodGroup(bloodGroup)) {
      setErrorMessage("Please select your blood group.")
      return
    }

    if (!isDistrictId(districtId)) {
      setErrorMessage("Please select your district.")
      return
    }

    if (!isUpazilaInDistrict(upazilaId, districtId)) {
      setErrorMessage("Please select a valid upazila for your district.")
      return
    }

    if (data.password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.")
      return
    }

    if (isUploadingAvatar) {
      setErrorMessage("Please wait for your profile photo upload to finish.")
      return
    }

    if (avatarPreview && !avatarUrl) {
      setErrorMessage(
        "Your profile photo did not finish uploading. Please try again or remove it."
      )
      return
    }

    submitLockRef.current = true
    setStatus("submitting")

    try {
      const { data: signUpData, error } = await signUp.email({
        name: data.name,
        email: data.email,
        password: data.password,
        image: avatarUrl ?? undefined,
        bloodGroup,
        district: districtId,
        upazila: upazilaId,
        role: selectedRole,
      })

      if (error) {
        setErrorMessage(getSignUpErrorMessage(error))
        setStatus("idle")
        return
      }

      if (!signUpData) {
        setErrorMessage("Unable to create your account. Please try again.")
        setStatus("idle")
        return
      }

      setStatus("success")
      router.push(data.callbackURL)
      router.refresh()
    } catch (error) {
      console.error("Sign-up request failed:", error)
      setErrorMessage(
        "Unable to reach the server. Please check your connection and try again."
      )
      setStatus("idle")
    } finally {
      submitLockRef.current = false
    }
  }

  return (
    <div>
      <div className="mb-7 space-y-2">
        <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400">
          <UserPlus className="size-5" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Create your account
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Join LifeDrop and help make a difference in your community.
        </p>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
        >
          <AlertCircle
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      {isSuccess ? (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300"
        >
          <CheckCircle2
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <span>
            Account created successfully. Redirecting to your dashboard...
          </span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <AuthRoleSelector
          value={selectedRole}
          onChange={(role) => {
            if (isPublicSignupRole(role)) {
              setSelectedRole(role)
            }
          }}
          legend="Register as"
          hint="Admin accounts cannot be registered publicly. Only existing administrators can assign the Admin role."
          lockedRoles={["admin"]}
          lockedDescription="Assigned by admins"
          disabled={isBusy}
        />

        <AuthField
          id="signup-name"
          name="name"
          label="Full name"
          icon={UserRound}
          autoComplete="name"
          placeholder="Your full name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          disabled={isBusy}
          required
        />

        <AuthField
          id="signup-email"
          name="email"
          label="Email address"
          type="email"
          icon={Mail}
          autoComplete="email"
          placeholder="you@example.com"
          disabled={isBusy}
          required
        />

        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <label
              htmlFor="signup-avatar"
              className="text-sm font-medium text-foreground"
            >
              Profile photo
            </label>
            <span
              id="signup-avatar-hint"
              className="text-xs text-muted-foreground"
            >
              Optional · up to 5 MB
            </span>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-border bg-background p-3 shadow-sm">
            <div className="relative">
              <UserAvatar
                user={{
                  name,
                  image: avatarUrl ?? avatarPreview ?? undefined,
                }}
                className="size-16 text-base"
              />
              {isUploadingAvatar ? (
                <span
                  className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 text-white"
                  aria-hidden="true"
                >
                  <Loader2 className="size-5 animate-spin" />
                </span>
              ) : null}
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={avatarInputRef}
                  id="signup-avatar"
                  name="avatar"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="sr-only"
                  aria-describedby="signup-avatar-hint signup-avatar-status"
                  onChange={handleAvatarChange}
                  disabled={isBusy}
                  tabIndex={-1}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={isBusy || isUploadingAvatar}
                  className="h-9 rounded-xl px-3 text-xs"
                >
                  <ImageUp className="size-3.5" aria-hidden="true" />
                  {avatarPreview ? "Change photo" : "Upload photo"}
                </Button>
                {avatarPreview ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveAvatar}
                    disabled={isBusy}
                    className="h-9 rounded-xl px-3 text-xs text-muted-foreground hover:text-foreground"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    Remove
                  </Button>
                ) : null}
              </div>

              {isUploadingAvatar ? (
                <div className="space-y-1" aria-live="polite">
                  <div
                    className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
                    role="progressbar"
                    aria-label="Profile photo upload progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={uploadProgress ?? 0}
                  >
                    <div
                      className="h-full rounded-full bg-red-600 transition-[width] duration-200"
                      style={{ width: `${uploadProgress ?? 0}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Uploading {avatarFileName ?? "photo"}…{" "}
                    {uploadProgress ?? 0}%
                  </p>
                </div>
              ) : null}

              {avatarError ? (
                <p
                  id="signup-avatar-status"
                  role="alert"
                  className="text-xs text-red-600 dark:text-red-400"
                >
                  {avatarError}
                </p>
              ) : avatarUrl ? (
                <p
                  id="signup-avatar-status"
                  className="text-xs text-emerald-600 dark:text-emerald-400"
                >
                  Photo uploaded successfully.
                </p>
              ) : (
                <p
                  id="signup-avatar-status"
                  className="text-xs text-muted-foreground"
                >
                  JPG, PNG, WebP or GIF.
                </p>
              )}
            </div>
          </div>
        </div>

        <AuthSelectField
          id="signup-blood-group"
          name="bloodGroup"
          label="Blood group"
          icon={Droplet}
          hint="Required"
          options={bloodGroupOptions}
          value={bloodGroup}
          onChange={(event) => setBloodGroup(event.target.value)}
          disabled={isBusy}
          required
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <AuthSelectField
            id="signup-district"
            name="district"
            label="District"
            icon={MapPin}
            options={districtOptions}
            value={districtId}
            onChange={(event) => {
              setDistrictId(event.target.value)
              setUpazilaId("")
            }}
            disabled={isBusy}
            required
          />

          <AuthSelectField
            id="signup-upazila"
            name="upazila"
            label="Upazila"
            icon={MapPinned}
            hint={districtId ? "Required" : "Select a district first"}
            options={upazilaOptions}
            value={upazilaId}
            onChange={(event) => setUpazilaId(event.target.value)}
            disabled={isBusy || !districtId}
            required
          />
        </div>

        <AuthField
          id="signup-password"
          name="password"
          label="Password"
          type="password"
          icon={LockKeyhole}
          hint="At least 8 characters"
          autoComplete="new-password"
          placeholder="Create a password"
          minLength={8}
          disabled={isBusy}
          required
        />

        <Button
          type="submit"
          size="lg"
          disabled={isBusy}
          className="h-11 w-full gap-2 rounded-xl bg-red-600 text-sm font-semibold text-white shadow-lg shadow-red-600/20 transition-all duration-200 hover:bg-red-700 focus-visible:ring-red-500/40 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Creating account...
            </>
          ) : isSuccess ? (
            <>
              <CheckCircle2 className="size-4" aria-hidden="true" />
              Account created
            </>
          ) : (
            <>
              Create account
              <ArrowRight
                className="size-4 transition-transform duration-200 group-hover/button:translate-x-0.5"
                aria-hidden="true"
              />
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="font-semibold text-red-600 underline-offset-4 transition-colors hover:text-red-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-card dark:text-red-400 dark:hover:text-red-300"
        >
          Login
        </Link>
      </p>
    </div>
  )
}

export default SignUpPage
