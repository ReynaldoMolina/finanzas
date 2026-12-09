"use client"

import { formatNumber } from "@/lib/formatters"
import { CheckIcon, XIcon } from "lucide-react"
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

interface DataTableProps {
  data: ArqueoPage[]
}

export function ArqueoTable({ data }: DataTableProps) {
  if (data.length <= 0) {
    return <EmptyList />
  }

  return (
    <div className="flex max-w-2xl flex-col gap-2">
      {data.map((item) => {
        const diferencia = (item.total || 0) - item.saldo
        const cuadrado = diferencia === 0

        return (
          <Link key={item.id} href={`/arqueo/${item.id}`}>
            <Card size="sm">
              <CardHeader className={cuadrado ? "gap-0" : ""}>
                <CardTitle>{item.cuenta}</CardTitle>

                {!cuadrado && (
                  <CardDescription className="text-red-500 dark:text-red-400">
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
        )
      })}
    </div>
  )
}
