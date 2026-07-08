(function () {
  "use strict";

  var scriptEl = document.currentScript;
  var apiBase = scriptEl.src.replace(/\/embed\.js.*$/, "");
  var targetSelector = scriptEl.getAttribute("data-target");
  var minChars = parseInt(scriptEl.getAttribute("data-min-chars") || "2", 10);
  var debounceMs = parseInt(scriptEl.getAttribute("data-debounce") || "300", 10);

  if (!targetSelector) {
    console.warn("[search-widget] Missing data-target attribute on embed.js script tag.");
    return;
  }

  function init() {
    var input = document.querySelector(targetSelector);
    if (!input) {
      console.warn('[search-widget] No element found for selector "' + targetSelector + '".');
      return;
    }
    new SearchWidget(input);
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function formatPrice(amount, currencyCode) {
    if (!amount) return null;
    try {
      return new Intl.NumberFormat("en-US", { style: "currency", currency: currencyCode }).format(amount);
    } catch (e) {
      return amount + " " + currencyCode;
    }
  }

  function injectStyles() {
    if (document.getElementById("shq-styles")) return;
    var style = document.createElement("style");
    style.id = "shq-styles";
    style.textContent =
      ".shq-wrap{position:relative;}" +
      ".shq-dropdown{position:absolute;top:100%;left:0;right:0;margin-top:8px;max-height:24rem;overflow-y:auto;" +
      "background:#fff;border:1px solid rgba(0,0,0,.1);border-radius:8px;box-shadow:0 4px 16px rgba(0,0,0,.12);z-index:9999;}" +
      ".shq-list{list-style:none;margin:0;padding:8px;}" +
      ".shq-item{display:flex;align-items:center;gap:12px;padding:8px;border-radius:6px;text-decoration:none;color:inherit;}" +
      ".shq-item:hover,.shq-item.shq-active{background:rgba(0,0,0,.05);}" +
      ".shq-thumb{width:48px;height:48px;flex-shrink:0;border-radius:6px;object-fit:cover;background:rgba(0,0,0,.06);}" +
      ".shq-title{font-size:14px;font-weight:500;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}" +
      ".shq-sold{font-size:12px;color:rgba(0,0,0,.5);margin:0;}" +
      ".shq-price{font-size:14px;white-space:nowrap;margin-left:auto;padding-left:8px;}" +
      ".shq-price-sale{color:#dc2626;}" +
      ".shq-price-compare{margin-left:6px;color:rgba(0,0,0,.4);text-decoration:line-through;}" +
      ".shq-empty,.shq-error,.shq-loading{padding:24px;text-align:center;font-size:14px;color:rgba(0,0,0,.6);}" +
      ".shq-error{color:#dc2626;}";
    document.head.appendChild(style);
  }

  function SearchWidget(input) {
    this.input = input;
    this.products = [];
    this.activeIndex = -1;
    this.debounceTimer = null;
    this.controller = null;

    injectStyles();

    var wrap = document.createElement("div");
    wrap.className = "shq-wrap";
    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(input);

    var dropdown = document.createElement("div");
    dropdown.className = "shq-dropdown";
    dropdown.setAttribute("role", "listbox");
    dropdown.style.display = "none";
    wrap.appendChild(dropdown);

    this.wrap = wrap;
    this.dropdown = dropdown;

    input.setAttribute("autocomplete", "off");
    input.addEventListener("input", this.onInput.bind(this));
    input.addEventListener("focus", this.onInput.bind(this));
    input.addEventListener("keydown", this.onKeyDown.bind(this));
    document.addEventListener("click", this.onDocumentClick.bind(this));
  }

  SearchWidget.prototype.onDocumentClick = function (event) {
    if (!this.wrap.contains(event.target)) this.close();
  };

  SearchWidget.prototype.close = function () {
    this.dropdown.style.display = "none";
  };

  SearchWidget.prototype.onInput = function () {
    var term = this.input.value.trim();
    clearTimeout(this.debounceTimer);

    if (term.length < minChars) {
      this.products = [];
      this.close();
      return;
    }

    this.debounceTimer = setTimeout(this.fetchResults.bind(this, term), debounceMs);
  };

  SearchWidget.prototype.fetchResults = function (term) {
    var self = this;
    if (this.controller) this.controller.abort();
    this.controller = new AbortController();

    this.renderLoading();

    fetch(apiBase + "/api/search?q=" + encodeURIComponent(term), {
      signal: this.controller.signal,
    })
      .then(function (res) {
        return res.json();
      })
      .then(function (data) {
        self.products = data.products || [];
        self.activeIndex = -1;
        self.render(data.error || null, term);
      })
      .catch(function (err) {
        if (err.name !== "AbortError") self.render("Search is temporarily unavailable", term);
      });
  };

  SearchWidget.prototype.renderLoading = function () {
    this.dropdown.style.display = "block";
    this.dropdown.innerHTML = '<div class="shq-loading">Searching…</div>';
  };

  SearchWidget.prototype.render = function (error, term) {
    this.dropdown.style.display = "block";

    if (error) {
      this.dropdown.innerHTML = '<div class="shq-error">' + escapeHtml(error) + "</div>";
      return;
    }

    if (this.products.length === 0) {
      this.dropdown.innerHTML =
        '<div class="shq-empty">No results for &ldquo;' + escapeHtml(term) + "&rdquo;</div>";
      return;
    }

    var self = this;
    var html = '<ul class="shq-list">';
    this.products.forEach(function (product, index) {
      var price = formatPrice(
        product.priceRange && product.priceRange.minVariantPrice && product.priceRange.minVariantPrice.amount,
        product.priceRange && product.priceRange.minVariantPrice && product.priceRange.minVariantPrice.currencyCode
      );
      var compareAmount =
        product.compareAtPriceRange &&
        product.compareAtPriceRange.maxVariantPrice &&
        product.compareAtPriceRange.maxVariantPrice.amount;
      var currency =
        product.priceRange && product.priceRange.minVariantPrice && product.priceRange.minVariantPrice.currencyCode;
      var compareAtPrice = formatPrice(compareAmount, currency);
      var minAmount =
        product.priceRange && product.priceRange.minVariantPrice && product.priceRange.minVariantPrice.amount;
      var onSale = compareAtPrice && compareAmount > minAmount;

      html +=
        '<li><a class="shq-item" href="/products/' +
        encodeURIComponent(product.handle) +
        '" data-index="' +
        index +
        '">';

      if (product.featuredImage && product.featuredImage.url) {
        html +=
          '<img class="shq-thumb" src="' +
          escapeHtml(product.featuredImage.url) +
          '" alt="' +
          escapeHtml(product.featuredImage.altText || product.title) +
          '">';
      } else {
        html += '<div class="shq-thumb"></div>';
      }

      html += '<div><p class="shq-title">' + escapeHtml(product.title) + "</p>";
      if (!product.availableForSale) html += '<p class="shq-sold">Sold out</p>';
      html += "</div>";

      if (price) {
        html += '<div class="shq-price">';
        html += '<span class="' + (onSale ? "shq-price-sale" : "") + '">' + price + "</span>";
        if (onSale) html += '<span class="shq-price-compare">' + compareAtPrice + "</span>";
        html += "</div>";
      }

      html += "</a></li>";
    });
    html += "</ul>";

    this.dropdown.innerHTML = html;

    this.dropdown.querySelectorAll(".shq-item").forEach(function (el) {
      el.addEventListener("click", function () {
        self.close();
      });
    });
  };

  SearchWidget.prototype.setActive = function (index) {
    this.activeIndex = index;
    var items = this.dropdown.querySelectorAll(".shq-item");
    items.forEach(function (el, i) {
      el.classList.toggle("shq-active", i === index);
    });
  };

  SearchWidget.prototype.onKeyDown = function (event) {
    if (this.dropdown.style.display === "none" || this.products.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      this.setActive((this.activeIndex + 1) % this.products.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      this.setActive((this.activeIndex - 1 + this.products.length) % this.products.length);
    } else if (event.key === "Escape") {
      this.close();
    } else if (event.key === "Enter" && this.activeIndex >= 0) {
      event.preventDefault();
      window.location.href = "/products/" + encodeURIComponent(this.products[this.activeIndex].handle);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
