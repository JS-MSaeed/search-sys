"use client";

import { useEffect, useRef, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import SearchDropdown from "./searchDropdown";

export default function SearchInput() {
  const [term, setTerm] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef(null);
  const debouncedTerm = useDebounce(term, 300);

  useEffect(() => {
    const query = debouncedTerm.trim();

    if (query.length < 2) {
      setProducts([]);
      setError(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(`/api/search?q=${encodeURIComponent(query)}`, {
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((data) => {
        setProducts(data.products ?? []);
        setError(data.error ?? null);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError("Search is temporarily unavailable");
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [debouncedTerm]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setActiveIndex(-1);
  }, [products]);

  const showDropdown = open && term.trim().length >= 2;

  function handleKeyDown(event) {
    if (!showDropdown || products.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((i) => (i + 1) % products.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => (i - 1 + products.length) % products.length);
    } else if (event.key === "Escape") {
      setOpen(false);
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      window.location.href = `/products/${products[activeIndex].handle}`;
    }
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-lg">
      <input
        type="search"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder="SEARCH"
        aria-label="Search products"
        aria-expanded={showDropdown}
        aria-controls="search-results"
        role="combobox"
        autoComplete="off"
        className="w-full font-bold rounded-lg border border-black/10 bg-white px-4 py-2 text-sm outline-none ring-black/20 focus:ring-2 dark:border-white/10 dark:bg-neutral-900 dark:ring-white/30"
      />

      {showDropdown && (
        <SearchDropdown
          term={term}
          loading={loading}
          error={error}
          products={products}
          activeIndex={activeIndex}
          onSelect={() => setOpen(false)}
        />
      )}
    </div>
  );
}
