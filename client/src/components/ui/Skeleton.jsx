export function CardSkeleton() {
  return (
    <div className="rounded-editorial overflow-hidden bg-ivory-soft border border-charcoal/8 shadow-card">
      <div className="aspect-[16/10] w-full skeleton-shimmer" />
      <div className="p-5 space-y-3">
        <div className="h-3 w-20 rounded-full skeleton-shimmer" />
        <div className="h-6 w-3/4 rounded-md skeleton-shimmer" />
        <div className="h-4 w-full rounded-md skeleton-shimmer" />
        <div className="h-4 w-2/3 rounded-md skeleton-shimmer" />
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div className="h-10 w-64 rounded-lg skeleton-shimmer" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  );
}
