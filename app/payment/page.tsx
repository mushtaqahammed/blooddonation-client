import type { Metadata } from "next"

import { PaymentCheckout } from "@/components/payment/payment-checkout"
import { requireSession } from "@/lib/auth-server"

export const metadata: Metadata = {
  title: "Payment | LifeDrop",
  description:
    "Make a secure one-time payment to support LifeDrop's blood donation community.",
}

export default async function PaymentPage() {
  const session = await requireSession("/payment")

  return (
    <PaymentCheckout
      user={{
        name: session.user.name,
        email: session.user.email,
      }}
    />
  )
}
