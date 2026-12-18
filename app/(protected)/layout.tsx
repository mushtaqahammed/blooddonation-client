export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <main className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--color-red-100),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(127,29,29,0.28),transparent_55%)]"
      />
      <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {children}
      </div>
    </main>
  )
}
