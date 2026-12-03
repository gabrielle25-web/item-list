import { useCallback, useEffect, useMemo, useState } from "react";

const API_URL = "https://dummyjson.com/products?limit=30";

function formatPrice(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function App() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [selectedId, setSelectedId] = useState(null);

  const loadProducts = useCallback(async () => {
    setStatus("loading");
    setError("");
    try {
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error(`Request failed (${response.status})`);
      }
      const data = await response.json();
      setProducts(Array.isArray(data.products) ? data.products : []);
      setStatus("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load items");
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const categories = useMemo(() => {
    const names = new Set(products.map((item) => item.category));
    return ["all", ...names];
  }, [products]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter((item) => {
      const matchesCategory = category === "all" || item.category === category;
      const matchesQuery =
        needle.length === 0 ||
        item.title.toLowerCase().includes(needle) ||
        item.brand?.toLowerCase().includes(needle);
      return matchesCategory && matchesQuery;
    });
  }, [products, query, category]);

  const selected = products.find((item) => item.id === selectedId) ?? null;

  return (
    <div className="phone">
      <header className="top">
        <div className="mast">
          <p className="eyebrow">Catalog 03 — live goods</p>
          <div className="title-row">
            <h1>Shelf</h1>
            <button
              type="button"
              className="refresh"
              onClick={loadProducts}
              disabled={status === "loading"}
            >
              {status === "loading" ? "Loading" : "Refresh"}
            </button>
          </div>
        </div>
        <p className="lede">
          A structured catalog from DummyJSON, set in Anton and IBM Plex.
        </p>
        <label className="search">
          <span className="sr-only">Search items</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search title or brand"
            inputMode="search"
          />
        </label>
      </header>

      {status === "ready" && (
        <div className="chips" role="tablist" aria-label="Categories">
          {categories.map((name) => (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={category === name}
              className={category === name ? "chip active" : "chip"}
              onClick={() => setCategory(name)}
            >
              {name}
            </button>
          ))}
        </div>
      )}

      <main>
        {status === "loading" && (
          <ul className="list" aria-busy="true" aria-label="Loading items">
            {Array.from({ length: 5 }, (_, index) => (
              <li key={index} className="card skeleton" />
            ))}
          </ul>
        )}

        {status === "error" && (
          <section className="notice">
            <h2>The list didn’t load</h2>
            <p>{error}</p>
            <button type="button" className="refresh" onClick={loadProducts}>
              Try again
            </button>
          </section>
        )}

        {status === "ready" && visible.length === 0 && (
          <section className="notice">
            <h2>Nothing matches</h2>
            <p>Try another word or category.</p>
          </section>
        )}

        {status === "ready" && visible.length > 0 && (
          <ul className="list">
            {visible.map((item, index) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="card"
                  onClick={() => setSelectedId(item.id)}
                >
                  <span className="index">{String(index + 1).padStart(2, "0")}</span>
                  <img src={item.thumbnail} alt="" />
                  <div className="card-copy">
                    <p className="brand">{item.brand || item.category}</p>
                    <h2>{item.title}</h2>
                    <p className="meta">
                      <span>{formatPrice(item.price)}</span>
                      <span>{item.rating.toFixed(1)}</span>
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>

      {selected && (
        <div className="sheet-backdrop" onClick={() => setSelectedId(null)}>
          <article
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="item-title"
            onClick={(event) => event.stopPropagation()}
          >
            <img src={selected.images?.[0] || selected.thumbnail} alt="" />
            <div className="sheet-body">
              <p className="brand">{selected.brand || selected.category}</p>
              <h2 id="item-title">{selected.title}</h2>
              <p className="price">{formatPrice(selected.price)}</p>
              <p className="description">{selected.description}</p>
              <button type="button" className="refresh" onClick={() => setSelectedId(null)}>
                Close
              </button>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
