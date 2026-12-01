import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "max-w-3xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h2 className="mt-3 font-display text-3xl leading-[1.02] font-semibold tracking-[-0.045em] text-ink sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      {description ? (
        <p className="mt-4 text-base leading-7 text-muted sm:text-lg">
          {description}
        </p>
      ) : null}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "coral" | "aqua" | "lemon" | "danger" | "success";
  className?: string;
}) {
  const tones: Record<string, string> = {
    neutral: "border-ink/10 bg-white/75 text-ink/70",
    coral: "border-coral/20 bg-coral/10 text-coral",
    aqua: "border-aqua/25 bg-aqua/10 text-[#00776e]",
    lemon: "border-lemon/50 bg-lemon/35 text-ink",
    danger: "border-red-200 bg-red-50 text-red-700",
    success: "border-emerald-200 bg-emerald-50 text-emerald-700",
  };
  return (
    <span className={cn("badge", tones[tone], className)}>{children}</span>
  );
}

export function Stat({
  value,
  label,
  className,
}: {
  value: React.ReactNode;
  label: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="font-display text-3xl font-semibold tracking-[-0.04em] text-ink sm:text-4xl">
        {value}
      </p>
      <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
        {label}
      </p>
    </div>
  );
}
