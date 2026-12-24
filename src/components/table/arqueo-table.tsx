"use client"

import { formatNumber } from "@/lib/formatters"
import { ArqueoPage } from "@/types"
import { EmptyList } from "./empty-list"
import Link from "next/link"
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card"
import { ListChecks } from "lucide-react"
import { useState } from "react"
import { Toggle } from "../ui/toggle"
import { Checkbox } from "../ui/checkbox"

interface DataTableProps {
  data: ArqueoPage[]
}

export function ArqueoTable({ data }: DataTableProps) {
  if (data.length <= 0) {
    return <EmptyList />
  }

  const [sumMode, setSumMode] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Array<string | number>>([])

  function handleToggleSumMode(pressed: boolean) {
    setSumMode(pressed)
    if (!pressed) {
      setSelectedIds([])
    }
  }

  function handleToggleItem(
    id: string | number,
    isChecked: boolean | "indeterminate"
  ) {
    const checked = isChecked === true
    setSelectedIds((prev) => {
      if (checked) {
        return prev.includes(id) ? prev : [...prev, id]
      }
      return prev.filter((itemId) => itemId !== id)
    })
  }

  const totalDiferencia = data.reduce((acc, item) => {
    if (!selectedIds.includes(item.id)) return acc

    const saldo = Number(item.saldo) || 0
    const total = Number(item.total) || 0
    const diferencia = total - saldo

    return acc + diferencia
  }, 0)

  return (
    <div className="flex max-w-2xl flex-col gap-2">
      <div className="inline-flex items-center gap-2">
        <Toggle
          variant="outline"
          className="w-fit"
          pressed={sumMode}
          onPressedChange={handleToggleSumMode}
        >
          <ListChecks />
          Ver diferencia
        </Toggle>
        {sumMode && (
          <div className="flex gap-2">
            <span className="font-mono text-sm font-medium">
              {formatNumber(totalDiferencia)}
            </span>
          </div>
        )}
      </div>
      {data.map((item) => {
        const diferencia = (item.total || 0) - item.saldo
        const cuadrado = diferencia === 0
        const isSelected = selectedIds.includes(item.id)

        return (
          <div key={item.id} className="flex w-full items-center gap-2">
            {sumMode && (
              <Checkbox
                checked={isSelected}
                onCheckedChange={(value) => handleToggleItem(item.id, value)}
                className="size-6"
                aria-label={`Seleccionar ${item.cuenta}`}
              />
            )}
            <Link href={`/arqueo/${item.id}`} className="w-full">
              <Card size="sm">
                <CardHeader className={cuadrado ? "gap-0" : ""}>
                  <CardTitle>
                    <span className="hover:underline">{item.cuenta}</span>
                  </CardTitle>

                  {!cuadrado && (
                    <CardDescription className="text-xs text-destructive">
                      {`
                    ${diferencia > 0 ? "Sobran" : "Faltan"}
                    ${formatNumber(diferencia)}
                  `}
                    </CardDescription>
                  )}
                  <CardAction className="flex gap-4">
                    <span className="font-mono font-semibold">
                      {formatNumber(Number(item.saldo))}
                    </span>
                  </CardAction>
                </CardHeader>
              </Card>
            </Link>
          </div>
        )
      })}
    </div>
  )
}
