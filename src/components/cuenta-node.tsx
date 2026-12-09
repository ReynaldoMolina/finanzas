"use client"

import { formatNumber } from "@/lib/formatters"
import { ChevronRight, DotIcon } from "lucide-react"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./ui/collapsible"
import { Button } from "./ui/button"
import Link from "next/link"
import { CuentaPage } from "@/types"

interface CuentaNodeProps {
  cuenta: CuentaPage
  cambio_dolar: number
  rangeString: string
}

export function CuentaNode({
  cuenta,
  cambio_dolar,
  rangeString,
}: CuentaNodeProps) {
  const isGroup = cuenta.is_group ?? false

  if (isGroup) {
    return (
      <Collapsible key={cuenta.id}>
        <CollapsibleTrigger
          render={
            <Button
              variant="secondary"
              className="w-full justify-between bg-secondary/50"
            >
              <div className="flex items-center gap-2">
                <ChevronRight className="transition-transform group-data-panel-open/button:rotate-90" />
                <Link
                  href={`/cuenta/${cuenta.id}`}
                  className="hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  {cuenta.nombre}
                </Link>
              </div>
              <Link
                href={`/transaccion?search=${cuenta.nombre}&cuenta=${cuenta.nombre}&search_field=Categoría${rangeString}`}
                className="font-mono hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                {cuenta.is_dollar &&
                  cuenta.saldo !== undefined &&
                  `$${formatNumber(cuenta.saldo / cambio_dolar)} | `}
                {formatNumber(cuenta.saldo ?? 0)}
              </Link>
            </Button>
          }
        />

        {/* Renderizado recursivo de los hijos de este grupo */}
        <CollapsibleContent className="pl-6">
          {cuenta.children && cuenta.children.length > 0 ? (
            cuenta.children.map((child) => (
              <CuentaNode
                key={child.id}
                cuenta={child}
                cambio_dolar={cambio_dolar}
                rangeString={rangeString}
              />
            ))
          ) : (
            <p className="p-2 text-muted-foreground">
              No hay cuentas asignadas
            </p>
          )}
        </CollapsibleContent>
      </Collapsible>
    )
  }

  // Si es una cuenta de movimiento final (hoja)
  return (
    <div className="flex items-center gap-2 border-b py-2 pr-2.5 pl-2 text-sm text-muted-foreground last:border-b-0">
      <Link
        href={`/cuenta/${cuenta.id}`}
        className="inline-flex items-center gap-1 hover:underline"
        onClick={(e) => e.stopPropagation()}
      >
        <DotIcon />
        {cuenta.nombre}
      </Link>
      <Link
        href={`/transaccion?cuenta=${cuenta.nombre}&search_field=Categoría&search=${cuenta.nombre}${rangeString}`}
        className="ml-auto font-mono hover:underline"
      >
        {cuenta.is_dollar &&
          cuenta.saldo !== undefined &&
          `$${formatNumber(cuenta.saldo / cambio_dolar)} | `}
        {formatNumber(cuenta.saldo ?? 0)}
      </Link>
      {/* )} */}
    </div>
  )
}
