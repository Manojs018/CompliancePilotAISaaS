import type { ButtonHTMLAttributes, HTMLAttributes } from "react";
import { cx } from "@/lib/cx";

export function Button({
  className,
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
}) {
  return (
    <button
      className={cx(
        "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition",
        variant === "primary" &&
          "bg-[rgb(var(--primary))] text-white shadow-glow hover:opacity-90",
        variant === "secondary" &&
          "bg-[rgb(var(--muted))] text-[rgb(var(--foreground))] hover:opacity-90",
        variant === "ghost" && "hover:bg-black/5 dark:hover:bg-white/5",
        className
      )}
      {...props}
    />
  );
}

export function Card({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx("glass rounded-3xl p-6 shadow-glow", className)} {...props} />;
}

export function Badge({
  className,
  tone = "neutral",
  ...props
}: HTMLAttributes<HTMLSpanElement> & {
  tone?: "neutral" | "success" | "warning" | "danger" | "info";
}) {
  const tones = {
    neutral: "bg-black/5 text-[rgb(var(--foreground))] dark:bg-white/10",
    success: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
    warning: "bg-amber-500/15 text-amber-600 dark:text-amber-300",
    danger: "bg-rose-500/15 text-rose-600 dark:text-rose-300",
    info: "bg-sky-500/15 text-sky-600 dark:text-sky-300"
  };
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        tones[tone],
        className
      )}
      {...props}
    />
  );
}
