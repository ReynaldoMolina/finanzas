import { Skeleton } from "@/components/ui/skeleton"

export function SkeletonCuentaTable() {
  return (
    <div className="flex max-w-2xl flex-col gap-0.5">
      <Skeleton className="h-7.5 w-40 dark:bg-secondary/50" />
      <Skeleton className="h-9 w-full dark:bg-secondary/50" />
      <Skeleton className="h-9 w-full dark:bg-secondary/50" />
      <Skeleton className="h-9 w-full dark:bg-secondary/50" />
    </div>
  )
}
