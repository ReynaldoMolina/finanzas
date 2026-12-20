import {
  ArqueoById,
  ArqueoPage,
  SearchParamsProps,
  SelectItemType,
} from "@/types"
import { db } from ".."
import { ajustes, arqueo, cuenta } from "../schema/schema"
import { asc, eq, sql, and, getColumns } from "drizzle-orm"
import { getAccountTotals } from "./ctes"
import { getSearchParams } from "./get-search-params"
import { buildSearchFilter } from "./build-search-filter"
import { getAjustesCambioDolar } from "./ajustes"

export async function getArqueos(searchParams: SearchParamsProps): Promise<{
  data: ArqueoPage[]
}> {
  const { from, to } = getSearchParams(searchParams)
  const { movimientosCTE, totalesCTE } = await getAccountTotals({ from, to })
  const { cambio_dolar } = await getAjustesCambioDolar()

  const filterBySearch = buildSearchFilter(searchParams, [cuenta.nombre])

  const rutaEfectivoSubquery = db
    .select({
      id: sql<number>`id`.as("id"),
      ruta: sql<string>`ruta`.as("ruta"),
    })
    .from(
      sql`
        (
          WITH RECURSIVE arbol_efectivo AS (
            SELECT
              id,
              ''::text AS ruta
            FROM ${cuenta}
            WHERE id = (
              SELECT ${ajustes.id_cuenta_efectivo}
              FROM ${ajustes}
              WHERE ${ajustes.id} = 1
            )

            UNION ALL

            SELECT
              c.id,
              CASE
                WHEN ae.ruta = '' THEN c.nombre::text
                ELSE (ae.ruta || ' · ' || c.nombre)::text
              END AS ruta
            FROM ${cuenta} c
            INNER JOIN arbol_efectivo ae ON c.id_padre = ae.id
          )
          SELECT id, ruta FROM arbol_efectivo
        ) AS ruta_efectivo
      `
    )
    .as("ruta_efectivo")

  const total = sql<number>`
    (
      evaluar_texto_sql(${arqueo.dolar_100}) * 100 +
      evaluar_texto_sql(${arqueo.dolar_50}) * 50 +
      evaluar_texto_sql(${arqueo.dolar_20}) * 20 +
      evaluar_texto_sql(${arqueo.dolar_10}) * 10 +
      evaluar_texto_sql(${arqueo.dolar_5}) * 5 +
      evaluar_texto_sql(${arqueo.dolar_2}) * 2 +
      evaluar_texto_sql(${arqueo.dolar_1}) * 1
    ) * ${cambio_dolar} +
    (
      evaluar_texto_sql(${arqueo.nio_1000}) * 1000 +
      evaluar_texto_sql(${arqueo.nio_500}) * 500 +
      evaluar_texto_sql(${arqueo.nio_200}) * 200 +
      evaluar_texto_sql(${arqueo.nio_100}) * 100 +
      evaluar_texto_sql(${arqueo.nio_50}) * 50 +
      evaluar_texto_sql(${arqueo.nio_20}) * 20 +
      evaluar_texto_sql(${arqueo.nio_10}) * 10 +
      evaluar_texto_sql(${arqueo.nio_5}) * 5 +
      evaluar_texto_sql(${arqueo.nio_1}) * 1 +
      evaluar_texto_sql(${arqueo.nio_050}) * 0.5 +
      evaluar_texto_sql(${arqueo.nio_025}) * 0.25 +
      evaluar_texto_sql(${arqueo.nio_010}) * 0.1
    )
  `

  try {
    const data = await db
      .with(movimientosCTE, totalesCTE)
      .select({
        id: arqueo.id,
        id_cuenta: arqueo.id_cuenta,
        cuenta: sql<string>`COALESCE(${rutaEfectivoSubquery.ruta}, ${cuenta.nombre})`,
        saldo: sql<number>`COALESCE(${totalesCTE.totalCuenta}, 0)`,
        total,
      })
      .from(arqueo)
      .innerJoin(cuenta, eq(arqueo.id_cuenta, cuenta.id))
      .leftJoin(totalesCTE, eq(cuenta.id, totalesCTE.cuentaId))
      .leftJoin(rutaEfectivoSubquery, eq(rutaEfectivoSubquery.id, cuenta.id))
      .where(and(filterBySearch))
      .orderBy(
        asc(sql`COALESCE(${rutaEfectivoSubquery.ruta}, ${cuenta.nombre})`)
      )

    return { data }
  } catch (error) {
    console.error(error)
    throw new Error("No se pudieron obtener los arqueos.")
  }
}

export async function getArqueoById(id: string): Promise<{ data: ArqueoById }> {
  try {
    const { movimientosCTE, totalesCTE } = await getAccountTotals({
      from: undefined,
      to: undefined,
    })

    const [data] = await db
      .with(movimientosCTE, totalesCTE)
      .select({
        ...getColumns(arqueo),
        saldo: sql<number>`COALESCE(${totalesCTE.totalCuenta}, 0)`,
      })
      .from(arqueo)
      .leftJoin(totalesCTE, eq(arqueo.id_cuenta, totalesCTE.cuentaId))
      .where(eq(arqueo.id, Number(id)))

    return { data }
  } catch (error) {
    console.error(error)
    throw new Error("No se pudo obtener el arqueo.")
  }
}

export async function getCuentasActivosArqueo(
  includeCuentaId?: number | string
): Promise<{
  data: SelectItemType[]
}> {
  try {
    const [cuentaEfectivo] = await db
      .select({ id: ajustes.id_cuenta_efectivo })
      .from(ajustes)
      .where(eq(ajustes.id, 1))

    if (!cuentaEfectivo) {
      return { data: [] }
    }

    const includeId =
      includeCuentaId !== undefined && includeCuentaId !== ""
        ? Number(includeCuentaId)
        : null
    const hasIncludeId = includeId !== null && !Number.isNaN(includeId)

    const result = await db.execute(sql`
      WITH RECURSIVE cuenta_arbol AS (
        -- 1. Construir la ruta completa desde las raíces (ej. Activos)
        SELECT
          id,
          nombre,
          id_padre,
          is_group,
          ''::text AS ruta,
          (id = ${cuentaEfectivo.id}) AS es_efectivo
        FROM cuenta
        WHERE id_padre IS NULL

        UNION ALL

        -- 2. Propagar la ruta y marcar todos los descendientes de id_cuenta_efectivo
        SELECT
          c.id,
          c.nombre,
          c.id_padre,
          c.is_group,
          CASE
            WHEN ca.ruta = '' THEN c.nombre::text
            ELSE (ca.ruta || ' · ' || c.nombre)::text
          END AS ruta,
          (ca.es_efectivo OR c.id = ${cuentaEfectivo.id}) AS es_efectivo
        FROM cuenta c
        INNER JOIN cuenta_arbol ca ON c.id_padre = ca.id
      )
      SELECT
        CAST(ca.id AS TEXT) AS value,
        ca.ruta AS label
      FROM cuenta_arbol ca
      WHERE (
        ca.es_efectivo = TRUE
        AND ca.is_group = FALSE
        AND NOT EXISTS (
          SELECT 1
          FROM arqueo a
          WHERE a.id_cuenta = ca.id
        )
      )
      ${hasIncludeId ? sql`OR ca.id = ${includeId}` : sql``}
      ORDER BY ca.ruta ASC
    `)

    const rows = Array.isArray(result) ? result : result.rows

    const data: SelectItemType[] = rows.map((row) => ({
      value: String(row.value ?? ""),
      label: String(row.label ?? ""),
    }))

    return { data }
  } catch (error) {
    console.error(error)
    throw new Error("No se pudieron obtener las cuentas de activos.")
  }
}
