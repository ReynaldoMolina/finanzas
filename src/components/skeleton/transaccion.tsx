import { Skeleton } from "@/components/ui/skeleton"

export function SkeletonTransaccionTable() {
  return (
    <div className="flex max-w-2xl flex-col gap-2">
      <Skeleton className="h-25 w-full rounded-xl dark:bg-secondary/50" />
      <Skeleton className="h-25 w-full rounded-xl dark:bg-secondary/50" />
      <Skeleton className="h-25 w-full rounded-xl dark:bg-secondary/50" />
    </div>
  )
}
