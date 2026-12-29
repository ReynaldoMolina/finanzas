import { SearchInput } from "@/components/search-input"
import { AppHeader } from "@/components/header"
import { PageWrapper } from "@/components/page-wrapper"
import { PlusIcon } from "lucide-react"
import { PageProps } from "@/types"
import { ArqueoWrapper } from "@/components/wrappers/arqueo"
import { Suspense } from "react"
import { LinkButton } from "@/components/link-button"
import { SkeletonArqueoTable } from "@/components/skeleton/arqueo"

const title = "Arqueos"

export const metadata = {
  title: title,
}

export default async function Page({ searchParams }: PageProps) {
  return (
    <>
      <AppHeader title={title} />
      <PageWrapper>
        <SearchInput>
          <LinkButton href="/arqueo/crear">
            <PlusIcon />
            Nuevo
          </LinkButton>
        </SearchInput>
        <Suspense fallback={<SkeletonArqueoTable />}>
          <ArqueoWrapper searchParams={await searchParams} />
        </Suspense>
      </PageWrapper>
    </>
  )
}
