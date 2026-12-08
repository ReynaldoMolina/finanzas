import {
  SearchParamsProps,
  TransaccionById,
  TransaccionTablaType,
} from "@/types"
import { db } from ".."
import { transaccion } from "../schema/schema"
import { desc, eq, and, sql } from "drizzle-orm"
import { buildDateFilter } from "./build-date-filter"
import { getSearchParams } from "./get-search-params"
import {
  buildTipoFilter,
  buildTransaccionFilter,
} from "./build-transaccion-filter"

export async function getTransacciones(
  searchParams: SearchParamsProps
): Promise<{
  data: TransaccionTablaType[]
  totalPages: number
}> {
  const filterByDate = buildDateFilter(searchParams, transaccion.fecha)
  const filterByType = buildTipoFilter(searchParams)
  const { limit, offset } = getSearchParams(searchParams)

  // Referencias a los alias co y cd usados en el FROM / LEFT JOIN
  const rutaOrigenSql = sql<string>`COALESCE(co.ruta, CAST(${transaccion.id_cuenta_origen} AS TEXT))`
  const rutaDestinoSql = sql<string>`COALESCE(cd.ruta, CAST(${transaccion.id_cuenta_destino} AS TEXT))`

  const searchFieldsMap = {
    categoria: [rutaOrigenSql],
    cuenta: [rutaDestinoSql],
    descripcion: [transaccion.descripcion],
    todo: [rutaOrigenSql, rutaDestinoSql, transaccion.descripcion],
  }

  const filterBySearch = buildTransaccionFilter(searchParams, searchFieldsMap)
  const conditions = and(filterBySearch, filterByDate, filterByType)

  const cteArbol = sql`
    WITH RECURSIVE cuenta_arbol AS (
      SELECT
        c.id,
        c.nombre,
        c.id_padre,
        c.nombre::text AS ruta
      FROM cuenta c
      INNER JOIN cuenta padre ON c.id_padre = padre.id
      WHERE padre.id_padre IS NULL

      UNION ALL

      SELECT
        c.id,
        c.nombre,
        c.id_padre,
        (ca.ruta || ' · ' || c.nombre)::text AS ruta
      FROM cuenta c
      INNER JOIN cuenta_arbol ca ON c.id_padre = ca.id
    )
  `

  try {
    const result = await db.execute(sql`
      ${cteArbol}
      SELECT
        ${transaccion.id} AS id,
        ${transaccion.tipo} AS tipo,
        ${transaccion.fecha} AS fecha,
        ${transaccion.monto} AS monto,
        ${rutaOrigenSql} AS cuenta_origen,
        ${rutaDestinoSql} AS cuenta_destino,
        ${transaccion.descripcion} AS descripcion
      FROM ${transaccion}
      LEFT JOIN cuenta_arbol co ON co.id = ${transaccion.id_cuenta_origen}
      LEFT JOIN cuenta_arbol cd ON cd.id = ${transaccion.id_cuenta_destino}
      WHERE ${conditions}
      ORDER BY ${desc(transaccion.fecha)}, ${desc(transaccion.id)}
      LIMIT ${limit}
      OFFSET ${offset}
    `)

    const data = (
      Array.isArray(result) ? result : result.rows
    ) as TransaccionTablaType[]

    const countResult = await db.execute(sql`
      ${cteArbol}
      SELECT COUNT(*)::int AS count
      FROM ${transaccion}
      LEFT JOIN cuenta_arbol co ON co.id = ${transaccion.id_cuenta_origen}
      LEFT JOIN cuenta_arbol cd ON cd.id = ${transaccion.id_cuenta_destino}
      WHERE ${conditions}
    `)

    const countRows = Array.isArray(countResult)
      ? countResult
      : countResult.rows
    const count = Number(countRows[0]?.count ?? 0)
    const totalPages = Math.ceil(count / limit) || 1

    return { data, totalPages }
  } catch (error) {
    console.error(error)
    throw new Error("No se pudieron obtener las transacciones.")
  }
}

export async function getTransaccionById(
  id: string
): Promise<{ data: TransaccionById }> {
  try {
    const [data] = await db
      .select()
      .from(transaccion)
      .where(eq(transaccion.id, Number(id)))

    return { data }
  } catch (error) {
    console.error(error)
    throw new Error("No se pudo obtener la transacción.")
  }
}
