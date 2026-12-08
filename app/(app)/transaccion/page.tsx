import { AppHeader } from "@/components/header"
import { PageWrapper } from "@/components/page-wrapper"
import { SearchInput } from "@/components/search-input"
import { PageProps } from "@/types"
import { DateRangeButtons } from "@/components/date-range-buttons"
import { Suspense } from "react"
import TransaccionWrapper from "@/components/wrappers/transaccion"
import { TransaccionFilter } from "@/components/transaccion-filter"
import { Loading } from "@/components/loading"
import { PlusIcon } from "lucide-react"
import { LinkButton } from "@/components/link-button"

const title = "Transacciones"

export const metadata = { title }

export default async function Page({ searchParams }: PageProps) {
  return (
    <>
      <AppHeader title={title} />
      <PageWrapper>
        <div className="flex flex-wrap gap-2">
          <SearchInput>
            <LinkButton href="/transaccion/crear">
              <PlusIcon />
              Nuevo
            </LinkButton>
          </SearchInput>
          <DateRangeButtons searchParams={await searchParams} />
          <TransaccionFilter />
        </div>

        <Suspense fallback={<Loading />}>
          <TransaccionWrapper searchParams={await searchParams} />
        </Suspense>
      </PageWrapper>
    </>
  )
}
