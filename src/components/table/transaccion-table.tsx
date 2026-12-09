"use client"

import { formatDate, formatNumber } from "@/lib/formatters"
import Link from "next/link"
import { TransaccionTablaType } from "@/types"
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card"
import { getTransaccionStyle } from "./get-transaccion-style"
import { cn } from "cn"
import { EmptyList } from "./empty-list"
import { Pagination } from "./pagination"

interface DataTableProps {
  data: TransaccionTablaType[]
  totalPages: number
}

export function TransaccionTable({ data, totalPages }: DataTableProps) {
  if (data.length <= 0) {
    return <EmptyList />
  }

  const totalMonto = data.reduce((acc, trx) => {
    const monto = parseFloat(trx.monto) || 0
    if (trx.tipo === "Gasto") {
      return acc - monto
    } else if (trx.tipo === "Ingreso") {
      return acc + monto
    } else if (trx.tipo === "Transferencia") {
      return acc
    }
    return acc + monto
  }, 0)

  return (
    <>
      <div className="flex flex-col gap-2">
        {data.map((item) => {
          const { textColor, sign } = getTransaccionStyle(item.tipo)

          return (
            <Link key={item.id} href={`/transaccion/${item.id}`}>
              <Card size="sm">
                <CardHeader className="gap-2">
                  <CardTitle className="truncate text-sm">
                    {item.descripcion ? (
                      item.descripcion
                    ) : (
                      <span>Sin descripción</span>
                    )}
                  </CardTitle>
                  <CardDescription className="flex flex-col gap-2">
                    <span className="text-xs text-muted-foreground">
                      {item.cuenta_origen}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {item.cuenta_destino}
                    </span>
                  </CardDescription>
                  <CardAction className="flex flex-col items-end gap-2">
                    <span className={cn("font-mono font-semibold", textColor)}>
                      {sign}
                      {formatNumber(Number(item.monto))}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate({ date: item.fecha, natural: true })}
                    </span>
                  </CardAction>
                </CardHeader>
              </Card>
            </Link>
          )
        })}
        <Card size="sm" className="bg-muted/50">
          <CardHeader className="gap-0">
            <CardTitle className="truncate text-sm">
              Total: {data.length}
            </CardTitle>
            <CardAction className="font-mono font-semibold">
              {formatNumber(totalMonto)}
            </CardAction>
          </CardHeader>
        </Card>
      </div>

      <Pagination totalPages={totalPages} />
    </>
  )
}
