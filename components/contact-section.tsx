"use client"

import * as React from "react"
import {
  CheckCircle2,
  CircleAlert,
  FileText,
  HeartHandshake,
  Loader2,
  Mail,
  MapPin,
  MessageCircleHeart,
  Phone,
  PhoneCall,
  Send,
  UserRound,
  type LucideIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { apiUrl } from "@/lib/api"
import { CONTACT_INFO, getContactPhoneHref } from "@/lib/contact"
import { cn } from "@/lib/utils"

type FieldName = "fullName" | "email" | "phone" | "subject" | "message"
type FieldErrors = Partial<Record<FieldName, string>>
type Feedback = { type: "success" | "error"; message: string }

const INITIAL_FORM: Record<FieldName, string> = {
  fullName: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
}

const FIELD_ORDER: readonly FieldName[] = [
  "fullName",
  "email",
  "phone",
  "subject",
  "message",
]

const FIELD_IDS: Record<FieldName, string> = {
  fullName: "contact-full-name",
  email: "contact-email",
  phone: "contact-phone",
  subject: "contact-subject",
  message: "contact-message",
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^\+?[0-9][0-9\s-]{7,17}$/

function validateForm(values: Record<FieldName, string>): FieldErrors {
  const errors: FieldErrors = {}
  const fullName = values.fullName.trim()
  const email = values.email.trim().toLowerCase()
  const phone = values.phone.trim()
  const subject = values.subject.trim()
  const message = values.message.trim()

  if (!fullName) {
    errors.fullName = "Please enter your full name."
  } else if (fullName.length > 120) {
    errors.fullName = "Full name must be at most 120 characters."
  }

  if (!email) {
    errors.email = "Please enter your email address."
  } else if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    errors.email = "Please enter a valid email address."
  }

  if (phone && !PHONE_PATTERN.test(phone)) {
    errors.phone = "Please enter a valid phone number, or leave this field empty."
  }

  if (!subject) {
    errors.subject = "Please enter a subject."
  } else if (subject.length > 150) {
    errors.subject = "Subject must be at most 150 characters."
  }

  if (!message) {
    errors.message = "Please enter your message."
  } else if (message.length > 3000) {
    errors.message = "Message must be at most 3000 characters."
  }

  return errors
}

export function ContactSection() {
  const [form, setForm] = React.useState<Record<FieldName, string>>(INITIAL_FORM)
  const [fieldErrors, setFieldErrors] = React.useState<FieldErrors>({})
  const [feedback, setFeedback] = React.useState<Feedback | null>(null)
  const [status, setStatus] = React.useState<"idle" | "submitting">("idle")
  const submitLockRef = React.useRef(false)
  const isSubmitting = status === "submitting"

  function updateField(field: FieldName, value: string) {
    setForm((current) => ({ ...current, [field]: value }))

    if (fieldErrors[field]) {
      setFieldErrors((current) => {
        if (!current[field]) {
          return current
        }

        const next = { ...current }
        delete next[field]
        return next
      })
    }

    if (feedback?.type === "success") {
      setFeedback(null)
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (submitLockRef.current || isSubmitting) {
      return
    }

    const errors = validateForm(form)

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setFeedback(null)

      const firstInvalidField = FIELD_ORDER.find((field) => errors[field])

      if (firstInvalidField) {
        document.getElementById(FIELD_IDS[firstInvalidField])?.focus()
      }

      return
    }

    submitLockRef.current = true
    setStatus("submitting")
    setFieldErrors({})
    setFeedback(null)

    try {
      const response = await fetch(apiUrl("/api/contact"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
        }),
      })

      const payload = (await response.json().catch(() => null)) as
        | { success?: boolean; error?: string }
        | null

      if (!response.ok || payload?.success !== true) {
        setFeedback({
          type: "error",
          message:
            payload?.error ||
            "We couldn't send your message right now. Please try again.",
        })
        return
      }

      setForm(INITIAL_FORM)
      setFeedback({
        type: "success",
        message:
          "Thank you! Your message has been sent successfully. Our team will get back to you soon.",
      })
    } catch {
      setFeedback({
        type: "error",
        message:
          "Unable to reach the server. Please check your connection and try again.",
      })
    } finally {
      submitLockRef.current = false
      setStatus("idle")
    }
  }

  return (
    <section
      aria-labelledby="contact-heading"
      className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 lg:px-8"
    >
      <div className="overflow-hidden rounded-[2rem] border border-border/70 bg-card shadow-[0_30px_80px_-40px_rgba(185,28,28,0.35)]">
        <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative overflow-hidden bg-gradient-to-br from-red-700 via-red-600 to-rose-600 p-6 text-white sm:p-8 lg:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-white/10 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-rose-950/25 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:22px_22px]"
            />

            <div className="relative">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-red-50 ring-1 ring-white/15">
                <MessageCircleHeart className="size-3.5" aria-hidden="true" />
                Contact us
              </span>

              <h2
                id="contact-heading"
                className="mt-4 text-3xl font-bold leading-tight tracking-tight text-balance sm:text-4xl"
              >
                Get in Touch
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-red-50/85 sm:text-base">
                Have a question about donating blood, requesting blood, or
                volunteering with LifeDrop? Send us a message and our team
                will be happy to help.
              </p>

              <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <li>
                  <a
                    href={getContactPhoneHref()}
                    className="group flex items-center gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-red-600"
                  >
                    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-white/20 transition-transform duration-200 group-hover:scale-105">
                      <PhoneCall className="size-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[0.7rem] font-semibold uppercase tracking-wider text-red-100/80">
                        {CONTACT_INFO.phoneLabel}
                      </span>
                      <span className="mt-0.5 block text-base font-semibold text-white">
                        {CONTACT_INFO.phone}
                      </span>
                      <span className="mt-0.5 block text-xs text-red-50/75">
                        For medical emergencies
                      </span>
                    </span>
                  </a>
                </li>

                <li>
                  <a
                    href={`mailto:${CONTACT_INFO.email}`}
                    className="group flex items-center gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-red-600"
                  >
                    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-white/20 transition-transform duration-200 group-hover:scale-105">
                      <Mail className="size-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[0.7rem] font-semibold uppercase tracking-wider text-red-100/80">
                        Email support
                      </span>
                      <span className="mt-0.5 block break-all text-base font-semibold text-white">
                        {CONTACT_INFO.email}
                      </span>
                    </span>
                  </a>
                </li>

                <li className="sm:col-span-2 lg:col-span-1">
                  <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/10 p-4">
                    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-white/20">
                      <MapPin className="size-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[0.7rem] font-semibold uppercase tracking-wider text-red-100/80">
                        Service area
                      </span>
                      <span className="mt-0.5 block text-sm font-semibold leading-snug text-white">
                        {CONTACT_INFO.serviceArea}
                      </span>
                    </span>
                  </div>
                </li>
              </ul>

              <div className="mt-6 flex items-start gap-2.5 rounded-2xl bg-red-950/20 p-4 text-xs leading-relaxed text-red-50/85 ring-1 ring-white/10">
                <HeartHandshake
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                <p>
                  Every message matters. Reach out for donation guidance,
                  account help, or partnership questions.
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 lg:p-10">
            <div className="mx-auto w-full max-w-xl">
              <h3 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Send us a message
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Fill out the form below and our team will get back to you.
              </p>

              {feedback ? (
                <div
                  role={feedback.type === "error" ? "alert" : "status"}
                  className={cn(
                    "mt-5 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm",
                    feedback.type === "success"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300"
                      : "border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
                  )}
                >
                  {feedback.type === "success" ? (
                    <CheckCircle2
                      className="mt-0.5 size-4 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <CircleAlert
                      className="mt-0.5 size-4 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span>{feedback.message}</span>
                </div>
              ) : null}

              <form
                onSubmit={handleSubmit}
                noValidate
                className="mt-6 space-y-5"
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <ContactInput
                    id={FIELD_IDS.fullName}
                    name="fullName"
                    label="Full Name"
                    icon={UserRound}
                    autoComplete="name"
                    placeholder="Your full name"
                    value={form.fullName}
                    onChange={(value) => updateField("fullName", value)}
                    error={fieldErrors.fullName}
                    required
                    disabled={isSubmitting}
                    maxLength={120}
                  />
                  <ContactInput
                    id={FIELD_IDS.email}
                    name="email"
                    type="email"
                    label="Email Address"
                    icon={Mail}
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(value) => updateField("email", value)}
                    error={fieldErrors.email}
                    required
                    disabled={isSubmitting}
                    maxLength={254}
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <ContactInput
                    id={FIELD_IDS.phone}
                    name="phone"
                    type="tel"
                    label="Phone Number"
                    icon={Phone}
                    autoComplete="tel"
                    placeholder="+880 1XXX-XXXXXX"
                    hint="Optional"
                    value={form.phone}
                    onChange={(value) => updateField("phone", value)}
                    error={fieldErrors.phone}
                    disabled={isSubmitting}
                    maxLength={20}
                  />
                  <ContactInput
                    id={FIELD_IDS.subject}
                    name="subject"
                    label="Subject"
                    icon={FileText}
                    placeholder="How can we help?"
                    value={form.subject}
                    onChange={(value) => updateField("subject", value)}
                    error={fieldErrors.subject}
                    required
                    disabled={isSubmitting}
                    maxLength={150}
                  />
                </div>

                <ContactTextarea
                  id={FIELD_IDS.message}
                  name="message"
                  label="Message"
                  placeholder="Tell us a little more about how we can help..."
                  value={form.message}
                  onChange={(value) => updateField("message", value)}
                  error={fieldErrors.message}
                  required
                  disabled={isSubmitting}
                  maxLength={3000}
                />

                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                  className="h-12 w-full gap-2 rounded-full bg-red-600 text-sm font-semibold text-white shadow-lg shadow-red-600/20 transition-all duration-200 hover:bg-red-700 focus-visible:ring-red-500/40 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="size-4" aria-hidden="true" />
                      Send Message
                    </>
                  )}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) {
    return null
  }

  return (
    <p
      id={id}
      role="alert"
      className="flex items-start gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
    >
      <CircleAlert
        className="mt-0.5 size-3.5 shrink-0"
        aria-hidden="true"
      />
      {message}
    </p>
  )
}

function ContactInput({
  id,
  label,
  icon: Icon,
  hint,
  error,
  onChange,
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "id" | "onChange"> & {
  id: string
  label: string
  icon: LucideIcon
  hint?: string
  error?: string
  onChange: (value: string) => void
}) {
  const errorId = `${id}-error`

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
          {props.required ? (
            <span className="ml-0.5 text-red-600 dark:text-red-500" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
        {hint ? (
          <span className="text-xs text-muted-foreground">{hint}</span>
        ) : null}
      </div>

      <div className="relative">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => onChange(event.target.value)}
          className={cn(
            "peer h-11 w-full rounded-xl border border-border bg-background pl-10 pr-3.5 text-sm text-foreground shadow-sm outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted-foreground/70 hover:border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:border-red-900/70",
            error &&
              "border-red-300 hover:border-red-400 focus:border-red-500 focus:ring-red-500/15 dark:border-red-900/70",
            className
          )}
          {...props}
        />
        <Icon
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground transition-colors peer-focus:text-red-500"
        />
      </div>

      <FieldError id={errorId} message={error} />
    </div>
  )
}

function ContactTextarea({
  id,
  label,
  error,
  onChange,
  className,
  ...props
}: Omit<React.ComponentProps<"textarea">, "id" | "onChange"> & {
  id: string
  label: string
  error?: string
  onChange: (value: string) => void
}) {
  const errorId = `${id}-error`

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
        {props.required ? (
          <span className="ml-0.5 text-red-600 dark:text-red-500" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>

      <textarea
        id={id}
        rows={5}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "min-h-32 w-full resize-y rounded-xl border border-border bg-background px-3.5 py-3 text-sm leading-relaxed text-foreground shadow-sm outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted-foreground/70 hover:border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:border-red-900/70",
          error &&
            "border-red-300 hover:border-red-400 focus:border-red-500 focus:ring-red-500/15 dark:border-red-900/70",
          className
        )}
        {...props}
      />

      <FieldError id={errorId} message={error} />
    </div>
  )
}
