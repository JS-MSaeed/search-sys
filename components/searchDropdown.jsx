import SearchLoading from "./searchLoading";
import SearchEmpty from "./searchEmpty";
import SearchItem from "./searchItem";

export default function SearchDropdown({
  term,
  loading,
  error,
  products,
  activeIndex,
  onSelect,
}) {
  return (
    <div
      role="listbox"
      className="absolute w-[80vw] top-full left-1/2 -translate-x-1/2 mt-2 min-h-96 overflow-y-auto rounded-lg border border-black/10 bg-white shadow-lg dark:border-white/10 dark:bg-neutral-900"
    >
      {loading ? (
        <SearchLoading />
      ) : error ? (
        <div className="p-6 text-center text-sm text-red-600 dark:text-red-400">{error}</div>
      ) : products.length === 0 ? (
        <SearchEmpty term={term} />
      ) : (
        <ul className="p-12 grid grid-cols-3 gap-2" id="search-results">
          {products.map((product, index) => (
            <SearchItem
              key={product.id}
              product={product}
              active={index === activeIndex}
              onSelect={onSelect}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
