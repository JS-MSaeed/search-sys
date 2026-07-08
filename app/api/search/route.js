import { ShopifyFetch } from "@/_lib/shopifyFetch";
import { searchQuery, buildSearchTerm } from "@/_lib/query";

// The widget in public/embed.js runs on the shop's storefront domain, a
// different origin than this app, so the browse-only search endpoint needs
// CORS enabled. Restrict via SHOPIFY_STOREFRONT_ORIGIN in production if you
// want to lock it down to your shop's domain(s) instead of "*".
const ALLOWED_ORIGIN = process.env.SHOPIFY_STOREFRONT_ORIGIN || "*";

function withCors(response) {
  response.headers.set("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
  response.headers.set("Access-Control-Allow-Methods", "GET, OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type");
  return response;
}

export async function OPTIONS() {
  return withCors(new Response(null, { status: 204 }));
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const term = (searchParams.get("q") ?? "").trim().slice(0, 100);

  if (term.length < 2) {
    return withCors(Response.json({ products: [] }));
  }

  try {
    const data = await ShopifyFetch(searchQuery, {
      query: buildSearchTerm(term),
    });

    const products = (data?.products?.edges ?? []).map(({ node }) => node);

    return withCors(Response.json({ products }));
  } catch (error) {
    console.error("Search request failed:", error);
    return withCors(
      Response.json(
        { products: [], error: "Search is temporarily unavailable" },
        { status: 502 }
      )
    );
  }
}
