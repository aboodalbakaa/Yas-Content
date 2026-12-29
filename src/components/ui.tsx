import Link from "next/link";
import { cn } from "@/utils/cn";

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <section className={cn("rounded-xl border border-line bg-card p-4", className)}>{children}</section>;
}

export function Button({
  href,
  children,
  variant = "primary",
  className,
  type = "button",
  size = "md",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  href?: string;
  variant?: "primary" | "ghost" | "danger";
  size?: "sm" | "md";
}) {
  const classes = cn(
    "inline-flex items-center justify-center rounded-[6px] border px-3 text-sm font-medium transition-[color,background-color,border-color,opacity] duration-150 disabled:opacity-50",
    size === "sm" ? "h-8" : "h-11",
    variant === "primary" && "border-transparent bg-accent text-accent-fg hover:opacity-[0.88]",
    variant === "ghost" && "border-line bg-transparent text-ink hover:bg-card",
    variant === "danger" && "border-transparent bg-negative text-bg hover:opacity-[0.88]",
    className,
  );
  if (href) return <Link href={href} className={classes}>{children}</Link>;
  return <button type={type} className={classes} style={{ transitionTimingFunction: "var(--ease)" }} {...props}>{children}</button>;
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5 text-sm">
      <span className="text-muted">{label}</span>
      {children}
    </label>
  );
}

export const inputClass = "h-11 w-full rounded-[6px] border border-line bg-bg px-3 text-ink outline-none transition-[border-color] duration-150 focus:border-accent";

export const textareaClass = "min-h-11 w-full rounded-[6px] border border-line bg-bg px-3 py-2.5 text-ink outline-none transition-[border-color] duration-150 focus:border-accent";

export function Badge({ children, tone = "info" }: { children: React.ReactNode; tone?: "info" | "positive" | "warning" | "negative" | "neutral" | "blue" | "green" | "amber" | "red" | "gray" }) {
  const map = { blue: "info", green: "positive", amber: "warning", red: "negative", gray: "neutral" } as const;
  const key = (map as Record<string, string>)[tone] ?? tone;
  const tones: Record<string, string> = {
    info: "text-info",
    positive: "text-positive",
    warning: "text-warning",
    negative: "text-negative",
    neutral: "text-muted",
  };
  return <span className={cn("inline-flex h-6 items-center rounded-[6px] border border-line px-2 text-xs font-medium", tones[key] ?? tones.neutral)}>{children}</span>;
}

export function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card className="p-4">
      <p className="text-xs text-faint">{label}</p>
      <p className="num mt-2 text-[22px] leading-none text-ink">{value}</p>
      {hint ? <p className="mt-2 text-xs text-muted">{hint}</p> : null}
    </Card>
  );
}

export function Empty({ title, body }: { title: string; body: string }) {
  return (
    <Card>
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm text-muted">{body}</p>
    </Card>
  );
}

export function Wordmark({ href = "/", onClick }: { href?: string; onClick?: () => void }) {
  return (
    <Link href={href} onClick={onClick} className="flex items-baseline gap-2">
      <span className="text-[15px] font-semibold tracking-[-0.04em]">YAS</span>
      <span className="num text-[12px] font-normal text-faint">Content</span>
    </Link>
  );
}
