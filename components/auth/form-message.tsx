import { CircleAlert, CircleCheck, Clock } from "lucide-react"

const styles = {
  success: { icon: CircleCheck, box: "border-green-200 bg-green-50 text-green-800" },
  error: { icon: CircleAlert, box: "border-red-200 bg-red-50 text-red-800" },
  pending: { icon: Clock, box: "border-amber-200 bg-amber-50 text-amber-900" },
}

// Usage: <FormMessage type="error">Invalid email or password.</FormMessage>
export function FormMessage({
  type,
  children,
}: {
  type: keyof typeof styles
  children: React.ReactNode
}) {
  const { icon: Icon, box } = styles[type]
  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${box}`}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  )
}