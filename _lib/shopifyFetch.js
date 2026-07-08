const domain = process.env.SHOPIFY_URL;
const accessToken = process.env.SHOPIFY_PUBLIC_ACCESS_TOKEN;
const apiVersion = "2026-04";

export async function ShopifyFetch(query, variables = {}) {
  if (!domain || !accessToken) {
    throw new Error(
      "Missing SHOPIFY_URL or SHOPIFY_PUBLIC_ACCESS_TOKEN environment variables"
    );
  }

  const res = await fetch(`https://${domain}/api/${apiVersion}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": accessToken,
    },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Shopify Storefront API request failed: ${res.status}`);
  }

  const { data, errors } = await res.json();

  if (errors?.length) {
    throw new Error(errors.map((e) => e.message).join("; "));
  }

  return data;
}
