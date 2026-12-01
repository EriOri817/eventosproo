export default function SiteLoading() {
  return (
    <div className="section-space">
      <div className="page-shell">
        <div className="h-8 w-40 animate-pulse rounded-full bg-ink/10" />
        <div className="mt-4 h-16 max-w-2xl animate-pulse rounded-2xl bg-ink/10" />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-80 animate-pulse rounded-3xl bg-ink/5"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
