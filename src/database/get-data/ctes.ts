import { and, eq, isNotNull, or, sql, SQLWrapper } from "drizzle-orm"
import { db } from ".."
import { ajustes, cuenta, transaccion } from "../schema/schema"
import { SearchParamsProps } from "@/types"
import { buildDateFilter } from "./build-date-filter"

export async function getAccountTotals(searchParams: SearchParamsProps) {
  const filterByDate = buildDateFilter(searchParams, transaccion.fecha)

  // Obtener la cuenta raíz de activos configurada en ajustes
  const [configAjustes] = await db
    .select({ idCuentaActivos: ajustes.id_cuenta_activos })
    .from(ajustes)
    .where(eq(ajustes.id, 1))

  const idCuentaActivos = configAjustes?.idCuentaActivos

  // Si la cuenta pertenece a la rama de id_cuenta_activos, se ignora el filtro de fecha.
  // Para las demás cuentas, se aplica el filtro de fecha.
  const getConditionalDateFilter = (cuentaCol: SQLWrapper) => {
    if (!idCuentaActivos) {
      return filterByDate
    }

    const isActivoBranch = sql`${cuentaCol} IN (
      WITH RECURSIVE rama_activos AS (
        SELECT id
        FROM ${cuenta}
        WHERE id = ${idCuentaActivos}

        UNION ALL

        SELECT c.id
        FROM ${cuenta} c
        INNER JOIN rama_activos ra ON c.id_padre = ra.id
      )
      SELECT id FROM rama_activos
    )`

    return or(isActivoBranch, filterByDate)
  }

  const origenDateFilter = getConditionalDateFilter(
    transaccion.id_cuenta_origen
  )
  const destinoDateFilter = getConditionalDateFilter(
    transaccion.id_cuenta_destino
  )

  const movimientosCTE = db.$with("movimientos").as(
    db
      .select({
        cuentaId: transaccion.id_cuenta_origen,
        montoEfectivo: sql<number>`
          CASE 
            WHEN ${transaccion.tipo} IN ('Gasto', 'Ingreso') THEN ${transaccion.monto}
            WHEN ${transaccion.tipo} = 'Transferencia' THEN -${transaccion.monto}
            ELSE 0 
          END
        `.as("monto_efectivo"),
      })
      .from(transaccion)
      .innerJoin(cuenta, eq(transaccion.id_cuenta_origen, cuenta.id))
      .where(and(isNotNull(transaccion.id_cuenta_origen), origenDateFilter))
      .unionAll(
        db
          .select({
            cuentaId: transaccion.id_cuenta_destino,
            montoEfectivo: sql<number>`
              CASE 
                WHEN ${transaccion.tipo} IN ('Ingreso', 'Transferencia') THEN ${transaccion.monto}
                WHEN ${transaccion.tipo} = 'Gasto' THEN -${transaccion.monto}
                ELSE 0 
              END
            `.as("monto_efectivo"),
          })
          .from(transaccion)
          .innerJoin(cuenta, eq(transaccion.id_cuenta_destino, cuenta.id))
          .where(
            and(isNotNull(transaccion.id_cuenta_destino), destinoDateFilter)
          )
      )
  )

  const totalesCTE = db.$with("totales_cuenta").as(
    db
      .select({
        cuentaId: movimientosCTE.cuentaId,
        totalCuenta:
          sql<number>`COALESCE(SUM(${movimientosCTE.montoEfectivo}), 0)`.as(
            "total_cuenta"
          ),
      })
      .from(movimientosCTE)
      .groupBy(movimientosCTE.cuentaId)
  )

  return { movimientosCTE, totalesCTE }
}
