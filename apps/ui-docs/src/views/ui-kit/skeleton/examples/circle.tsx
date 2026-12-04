import { Skeleton } from "@bitcart/ui-kit/components"

export const CircleSkeletonExample: React.FC = () => (
  <div className="flex gap-4 max-w-xs w-full items-center">
    <Skeleton className="rounded-full size-12" />

    <div className="flex flex-1 flex-col gap-2">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-3/5" />
    </div>
  </div>
)
