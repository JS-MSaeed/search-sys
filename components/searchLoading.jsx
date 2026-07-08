export default function SearchLoading() {
  return (
    <ul className="p-2">
      {Array.from({ length: 4 }).map((_, i) => (
        <li key={i} className="flex items-center gap-3 p-2">
          <div className="h-12 w-12 shrink-0 animate-pulse rounded-md bg-black/10 dark:bg-white/10" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-3/4 animate-pulse rounded bg-black/10 dark:bg-white/10" />
            <div className="h-3 w-1/4 animate-pulse rounded bg-black/10 dark:bg-white/10" />
          </div>
        </li>
      ))}
    </ul>
  );
}
