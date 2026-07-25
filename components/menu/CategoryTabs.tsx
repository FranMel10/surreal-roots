"use client";

type Category = { id: string; name: string };

export function CategoryTabs({ categories }: { categories: Category[] }) {
  function scrollTo(id: string) {
    document.getElementById(`category-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="sticky top-0 z-30 bg-[var(--bg)] border-b border-[var(--border)] px-6 py-3 flex gap-2 overflow-x-auto">
      {categories.map((c) => (
        <button
          key={c.id}
          onClick={() => scrollTo(c.id)}
          className="shrink-0 rounded-full border border-[var(--border)] px-4 py-1.5 text-sm hover:border-clay transition-colors"
        >
          {c.name}
        </button>
      ))}
    </div>
  );
}
