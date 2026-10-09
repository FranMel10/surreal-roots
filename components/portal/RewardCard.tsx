export function RewardCard({
  title,
  pointsCost,
  imageUrl,
}: {
  title: string;
  pointsCost?: number;
  imageUrl?: string | null;
}) {
  return (
    <div className="shrink-0 w-[118px]">
      <div className="w-full aspect-square rounded-[16px] bg-[#2a211b] overflow-hidden mb-2 border border-white/5">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt={title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-2xl">☕</div>
        )}
      </div>
      <p className="text-sm text-cream leading-tight mb-0.5 line-clamp-2">{title}</p>
      {pointsCost != null && (
        <p className="text-xs text-cream/45">{pointsCost.toLocaleString("es-SV")} pts</p>
      )}
    </div>
  );
}
