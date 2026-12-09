"use client"

import { useUpdateParams } from "@/hooks/use-update-params"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../ui/select"
import { ITEMS_PER_PAGE } from "@/database/get-data/items-per-page"
import { ReadonlyURLSearchParams } from "next/navigation"

interface FilterLimitProps {
  searchParams: ReadonlyURLSearchParams
  totalPages: number
}

export function FilterLimit({ searchParams, totalPages }: FilterLimitProps) {
  const limitParam = searchParams.get("limit") || String(ITEMS_PER_PAGE)
  const { updateParams } = useUpdateParams()
  const options = [10, 20, 50, 100, 200]

  function handleChange(newLimit: string | null) {
    if (newLimit === null) return
    updateParams({
      limit: Number(newLimit) === ITEMS_PER_PAGE ? null : newLimit,
    })
  }

  return (
    <Select
      value={limitParam}
      onValueChange={handleChange}
      // disabled={totalPages <= 1}
    >
      <SelectTrigger>
        <SelectValue placeholder="Seleccionar" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Por página</SelectLabel>
          {options.map((value) => (
            <SelectItem key={value} value={String(value)}>
              {value}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
