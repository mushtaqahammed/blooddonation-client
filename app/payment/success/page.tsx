import { Suspense } from "react"
import type { Metadata } from "next"

import { PaymentSuccess } from "@/components/payment/payment-success"
import { requireSession } from "@/lib/auth-server"

export const metadata: Metadata = {
  title: "Payment Status | LifeDrop",
  description: "View the status of your LifeDrop payment.",
}

function PaymentSuccessFallback() {
  return (
    <main className="mx-auto flex min-h-[50vh] w-full max-w-3xl items-center justify-center px-4 py-16">
      <p role="status" className="text-sm text-muted-foreground">
        Checking your payment status...
      </p>
    </main>
  )
}

export default async function PaymentSuccessPage() {
  await requireSession("/payment/success")

  return (
    <Suspense fallback={<PaymentSuccessFallback />}>
      <PaymentSuccess />
    </Suspense>
  )
}
