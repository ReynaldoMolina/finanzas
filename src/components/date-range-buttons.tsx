"use client"

import {
  getCurrentMonth,
  lastMonth,
  lastWeek,
  thisWeek,
  thisYear,
  today,
  yesterday,
} from "@/lib/get-date"
import { SearchParamsProps } from "@/types"
import { getSearchParams } from "@/database/get-data/get-search-params"
import { useUpdateParams } from "@/hooks/use-update-params"
import { DateSelector } from "./date-selector"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu"
import { Button } from "./ui/button"
import { formatDate } from "@/lib/formatters"
import { CalendarSearchIcon } from "lucide-react"
import { useState } from "react"

export function DateRangeButtons({
  searchParams,
}: {
  searchParams: SearchParamsProps
}) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const { updateParams } = useUpdateParams()
  const { from, to } = getSearchParams(searchParams)
  const { firstDay, lastDay } = getCurrentMonth()

  const rangeOptions = [
    { label: "Este mes", range: { from: undefined, to: undefined } },
    { label: "Esta semana", range: thisWeek() },
    { label: "Hoy", range: today() },
    { label: "Mes pasado", range: lastMonth() },
    { label: "Semana pasada", range: lastWeek() },
    { label: "Ayer", range: yesterday() },
    { label: "Este año", range: thisYear() },
  ]

  const currentOption = rangeOptions.find(
    ({ range }) => from === range.from && to === range.to
  )

  const buttonLabel = currentOption
    ? currentOption.label
    : from === to
      ? formatDate({ date: from ?? firstDay, short: true })
      : `${formatDate({ date: from ?? firstDay, short: true })} - ${formatDate({ date: to ?? lastDay, short: true })}`

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="outline">
              <CalendarSearchIcon />
              {buttonLabel}
            </Button>
          }
        />
        <DropdownMenuContent className="w-fit gap-2">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Fecha</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={currentOption ? currentOption.label : "Otro"}
            >
              {rangeOptions.map(({ label, range }) => {
                return (
                  <DropdownMenuRadioItem
                    key={label}
                    value={label}
                    onClick={() =>
                      updateParams({
                        from: range.from,
                        to: range.to,
                        page: null,
                      })
                    }
                  >
                    {label}
                  </DropdownMenuRadioItem>
                )
              })}
              <DropdownMenuRadioItem
                value="Otro"
                onClick={() => setIsDrawerOpen(true)}
              >
                Otro
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <DateSelector
        searchParams={searchParams}
        isDrawerOpen={isDrawerOpen}
        setIsDrawerOpen={setIsDrawerOpen}
      />
    </>
  )
}
