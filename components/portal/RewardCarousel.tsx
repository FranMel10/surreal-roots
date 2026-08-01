import { RewardCard } from "@/components/portal/RewardCard";

export type Reward = { id: string; title: string; description?: string; imageUrl?: string | null };

export function RewardCarousel({ rewards }: { rewards: Reward[] }) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-1">
      {rewards.map((reward) => (
        <RewardCard key={reward.id} title={reward.title} description={reward.description} imageUrl={reward.imageUrl} />
      ))}
    </div>
  );
}
