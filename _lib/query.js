export const searchQuery = `
query SearchProducts($query: String!) {
  products(
    first: 10
    query: $query
  ) {
    edges {
      node {
        id
        title
        handle
        availableForSale

        featuredImage {
          url
          altText
        }

        priceRange {
          minVariantPrice {
            amount
            currencyCode
          }
        }

        compareAtPriceRange {
          maxVariantPrice {
            amount
          }
        }
      }
    }
  }
}
`;

// Shopify's search syntax treats quotes, colons and boolean keywords as
// control characters, so strip anything that could let user input break
// out of the intended field match and inject extra filters.
export function buildSearchTerm(term) {
  const cleaned = term.replace(/["\\:]/g, "").trim();
  return `title:*${cleaned}* AND status:active`;
}
