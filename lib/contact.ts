export const CONTACT_INFO = {
  email: "support@lifedrop.app",
  phone: "999",
  phoneLabel: "Emergency Hotline",
  serviceArea: "Serving communities across Bangladesh",
} as const

export function getContactPhoneHref(phone: string = CONTACT_INFO.phone) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`
}
