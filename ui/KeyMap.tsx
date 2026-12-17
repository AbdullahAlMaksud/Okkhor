import { useState } from "react";
import { Search } from "lucide-react";
import groups from "./keymap.json";

export function KeyMap() {
  const [query, setQuery] = useState("");
  const q = query.trim().normalize();
  const results = groups
    .map(({ title, items }) => ({
      title,
      items: items.filter(
        ([keys, bn]) => keys.includes(q) || bn.normalize().includes(q),
      ),
    }))
    .filter((group) => group.items.length);
  return (
    <div className="key-map">
      <label className="key-search">
        <Search />
        <input
          type="search"
          autoFocus
          aria-label="কী-ম্যাপে খুঁজুন"
          placeholder="খুঁজুন  ·  খ, kh, ক্ষ, kSh"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      {!results.length && (
        <div className="empty">
          মিল পাওয়া যায়নি। বড় ও ছোট হাতের অক্ষর মিলিয়ে দেখুন।
        </div>
      )}
      {results.map(({ title, items }) => (
        <div key={title}>
          <h2>{title}</h2>
          <section className="key-grid">
            {items.map(([keys, bn]) => (
              <div className="key-pair" key={keys}>
                <strong>{bn}</strong>
                <kbd>{keys}</kbd>
              </div>
            ))}
          </section>
        </div>
      ))}
    </div>
  );
}
