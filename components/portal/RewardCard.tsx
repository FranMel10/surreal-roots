export function RewardCard({
  title,
  description,
  imageUrl,
}: {
  title: string;
  description?: string;
  imageUrl?: string | null;
}) {
  return (
    <div className="shrink-0 w-40 rounded-md border border-[var(--border)] bg-[var(--card)] overflow-hidden">
      <div className="w-full h-24 bg-espresso-50 dark:bg-espresso-700">
        {imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt={title} className="w-full h-full object-cover" />
        )}
      </div>
      <div className="p-3">
        <p className="font-medium text-sm mb-1">{title}</p>
        {description && (
          <p className="text-xs text-espresso-400 dark:text-espresso-100 line-clamp-2">{description}</p>
        )}
      </div>
    </div>
  );
}
