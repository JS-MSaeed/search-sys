import Image from "next/image";

function formatPrice(amount, currencyCode) {
  if (!amount) return null;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCode,
  }).format(amount);
}

export default function SearchItem({ product, active, onSelect }) {
  const price = formatPrice(
    product.priceRange?.minVariantPrice?.amount,
    product.priceRange?.minVariantPrice?.currencyCode
  );
  const compareAtPrice = formatPrice(
    product.compareAtPriceRange?.maxVariantPrice?.amount,
    product.priceRange?.minVariantPrice?.currencyCode
  );
  const onSale =
    compareAtPrice &&
    product.compareAtPriceRange?.maxVariantPrice?.amount >
      product.priceRange?.minVariantPrice?.amount;

  return (
    <li>
      <a
        href={`/products/${product.handle}`}
        onClick={() => onSelect?.(product)}
        className={`flex items-start gap-3 rounded-md p-2 transition-colors ${
          active
            ? "bg-black/5 dark:bg-white/10"
            : "hover:bg-black/5 dark:hover:bg-white/10"
        }`}
      >
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-md bg-black/5 dark:bg-white/10">
          {product.featuredImage?.url && (
            // eslint-disable-next-line @next/next/no-img-element
            <Image
              src={product.featuredImage.url}
              alt={product.featuredImage.altText ?? product.title}
              fill
              className="h-full w-full object-fill "
            />
          )}
        </div>

        <div className="flex min-w-0 flex-1 items-start flex-col gap-1">
          <div className="min-w-0 flex-1 ">
            <p className="truncate text-sm font-medium">{product.title}</p>
            {!product.availableForSale && (
              <p className="text-xs text-black/50 dark:text-white/50">
                Sold out
              </p>
            )}
          </div>

          {price && (
            <div className="shrink-0 text-right text-sm">
              <span className={onSale ? "text-red-600 dark:text-red-400" : ""}>
                {price}
              </span>
              {onSale && (
                <span className="ml-2 text-black/40 line-through dark:text-white/40">
                  {compareAtPrice}
                </span>
              )}
            </div>
          )}
        </div>
      </a>
    </li>
  );
}
