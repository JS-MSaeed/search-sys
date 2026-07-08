export default function SearchEmpty({ term }) {
  return (
    <div className="p-6 text-center text-sm text-black/60 dark:text-white/60">
      No results for <span className="font-medium">&ldquo;{term}&rdquo;</span>
    </div>
  );
}
