import { AppHeader } from "@/components/header"
import { PageWrapper } from "@/components/page-wrapper"
import { SearchInput } from "@/components/search-input"
import { PageProps } from "@/types"
import { DateRangeButtons } from "@/components/date-range-buttons"
import { Suspense } from "react"
import TransaccionWrapper from "@/components/wrappers/transaccion"
import { TransaccionFilter } from "@/components/transaccion-filter"
import { PlusIcon } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { TRANSACCION_TIPO } from "@/lib/tipos"
import Link from "next/link"
import { SkeletonTransaccionTable } from "@/components/skeleton/transaccion"

const title = "Transacciones"

export const metadata = { title }

export default async function Page({ searchParams }: PageProps) {
  return (
    <>
      <AppHeader title={title} />
      <PageWrapper>
        <div className="flex flex-wrap gap-2">
          <SearchInput>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button>
                    <PlusIcon />
                    Nuevo
                  </Button>
                }
              />
              <DropdownMenuContent>
                {TRANSACCION_TIPO.map((item) => (
                  <DropdownMenuItem
                    key={item}
                    render={<Link href={`transaccion/crear?tipo=${item}`} />}
                  >
                    {item}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </SearchInput>
          <DateRangeButtons searchParams={await searchParams} />
          <TransaccionFilter />
        </div>

        <Suspense fallback={<SkeletonTransaccionTable />}>
          <TransaccionWrapper searchParams={await searchParams} />
        </Suspense>
      </PageWrapper>
    </>
  )
}
