import Link from "next/link";
import { RewardCard } from "@/components/portal/RewardCard";

export type Reward = {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string | null;
  pointsCost?: number;
};

export function RewardCarousel({ rewards }: { rewards: Reward[] }) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-1 -mx-1 px-1">
      {rewards.map((reward) => (
        <Link
          key={reward.id}
          href={`/portal/premios/${reward.id}`}
          className="shrink-0"
        >
          <RewardCard
            title={reward.title}
            pointsCost={reward.pointsCost}
            imageUrl={reward.imageUrl}
          />
        </Link>
      ))}
    </div>
  );
}
