import { getCuentas } from "@/database/get-data/cuenta"
import { PageWrapperType } from "@/types"
import { formatNumber } from "@/lib/formatters"
import { getAjustesCambioDolar } from "@/database/get-data/ajustes"
import { EmptyList } from "../table/empty-list"
import Link from "next/link"
import { CuentaNode } from "../cuenta-node"

export async function CuentaWrapper({ searchParams }: PageWrapperType) {
  const { data } = await getCuentas(searchParams)
  const { cambio_dolar } = await getAjustesCambioDolar()

  if (data.length <= 0) return <EmptyList />

  // const gastos = data.find((item) => item.nombre === "Gasto")
  // const ingresos = data.find((item) => item.nombre === "Ingreso")

  // const salario = ingresos?.categorias.find((e) => e.id === 6) ?? undefined
  // const pedidosYa = salario?.cuentas.find((e) => e.id === 46)?.saldo ?? 0

  // const deducciones = gastos?.categorias.find((e) => e.id === 9)?.subtotal ?? 0
  // const moto = gastos?.categorias.find((e) => e.id === 8)?.subtotal ?? 0

  // const utilidad = (ingresos?.subtotal ?? 0) - (gastos?.subtotal ?? 0)
  // const gananciaPeya = pedidosYa - deducciones - moto

  const from = searchParams.from ?? ""
  const to = searchParams.to ?? ""
  const rangeString = Boolean(from && to) ? `&from=${from}&to=${to}` : ""

  return (
    <div className="mt-4 max-w-2xl space-y-12">
      {/* data */}
      {data.map((cuenta) => {
        return (
          <section key={cuenta.nombre} className="mb-10">
            {/* Nivel 1: Cuenta Raíz (Activo, Pasivo, etc.) */}
            <div className="mx-2.5 flex items-center gap-2 pb-2 font-semibold">
              {/* <TagIcon size={17} /> */}
              <Link href={`/cuenta/${cuenta.id}`} className="hover:underline">
                {cuenta.nombre}
              </Link>
              <Link
                href={`/transaccion?cuenta=${cuenta.nombre}${rangeString}`}
                className="ml-auto hover:underline"
              >
                {formatNumber(cuenta.saldo)}
              </Link>
            </div>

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
              <div className="pl-6">
                <p className="text-muted-foreground italic">
                  No hay cuentas asignadas
                </p>
              </div>
            )}
          </section>
        )
      })}

      {/* {data.length > 0 ? (
        <section className="space-y-0">
          <div className="mx-2.5 flex items-center gap-2 pb-2 font-semibold">
            <TagIcon size={16} />
            <h2>Utilidad</h2>
            <span className="ml-auto"></span>
          </div>

          <ul className="ml-6">
            <li className="flex items-center gap-2 px-2.5 py-2 text-muted-foreground not-last:border-b">
              <span>Ingresos - Gastos</span>
              <span className="ml-auto">{formatNumber(utilidad)}</span>
            </li>
            <li className="flex items-center gap-2 px-2.5 py-2 text-muted-foreground not-last:border-b">
              <span>PedidosYa</span>
              <span className="ml-auto">{formatNumber(gananciaPeya)}</span>
            </li>
          </ul>
        </section>
      ) : null} */}
    </div>
  )
}
