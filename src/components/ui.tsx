import Link from "next/link";
import { cn } from "@/utils/cn";

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <section className={cn("rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5", className)}>{children}</section>;
}

export function Button({
  href,
  children,
  variant = "primary",
  className,
  type = "button",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: string; variant?: "primary" | "ghost" | "danger" }) {
  const classes = cn(
    "inline-flex min-h-11 items-center justify-center rounded-full px-4 text-sm font-semibold transition active:scale-[0.98] disabled:opacity-50",
    variant === "primary" && "bg-[#3898ec] text-white hover:bg-[#2d86d4]",
    variant === "ghost" && "border border-white/15 bg-white/5 text-white hover:bg-white/10",
    variant === "danger" && "bg-red-600 text-white",
    className,
  );
  if (href) return <Link href={href} className={classes}>{children}</Link>;
  return <button type={type} className={classes} {...props}>{children}</button>;
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5 text-sm">
      <span className="text-white/70">{label}</span>
      {children}
    </label>
  );
}

export const inputClass = "w-full rounded-xl border border-white/10 bg-black/40 px-3 text-white outline-none focus:border-[#3898ec]";

export function Badge({ children, tone = "blue" }: { children: React.ReactNode; tone?: "blue" | "green" | "amber" | "red" | "gray" }) {
  const tones = {
    blue: "bg-[#3898ec]/15 text-[#8ec8ff]",
    green: "bg-emerald-400/15 text-emerald-300",
    amber: "bg-amber-400/15 text-amber-200",
    red: "bg-red-400/15 text-red-200",
    gray: "bg-white/10 text-white/70",
  };
  return <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-medium", tones[tone])}>{children}</span>;
}

export function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card>
      <p className="text-xs uppercase tracking-wide text-white/50">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
      {hint ? <p className="mt-1 text-xs text-white/45">{hint}</p> : null}
    </Card>
  );
}

export function Empty({ title, body }: { title: string; body: string }) {
  return (
    <Card className="text-center">
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm text-white/55">{body}</p>
    </Card>
  );
}
