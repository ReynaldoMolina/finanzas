import {
  Cuenta,
  CuentaPage,
  GroupedSelectResult,
  SearchParamsProps,
  SelectItemType,
} from "@/types"
import { db } from ".."
import { ajustes, cuenta } from "../schema/schema"
import { eq, asc, sql } from "drizzle-orm"
import { TransaccionTipo } from "@/lib/tipos"
import { getAccountTotals } from "./ctes"

export async function getCuentas(
  searchParams: SearchParamsProps
): Promise<{ data: CuentaPage[] }> {
  const { movimientosCTE, totalesCTE } = getAccountTotals(searchParams)

  try {
    // 1. Traer todas las cuentas con sus totales calculados
    const rows = await db
      .with(movimientosCTE, totalesCTE)
      .select({
        id: cuenta.id,
        nombre: cuenta.nombre,
        id_padre: cuenta.id_padre,
        is_group: cuenta.is_group,
        is_dollar: cuenta.is_dollar,
        // saldo: sql<number>`COALESCE(${totalesCTE.saldoCuenta}, 0)`,
        saldo: sql<number>`0`,
      })
      .from(cuenta)
      // .leftJoin(totalesCTE, eq(cuenta.id, totalesCTE.cuentaId))
      .orderBy(asc(cuenta.id))

    // 2. Identificar las cuentas raíz
    const rootAccounts = rows.filter((r) => r.id_padre === null)

    // Función recursiva para construir el árbol y acumular saldos de grupos
    function buildSubtree(parentId: number): CuentaPage {
      const children = rows.filter((r) => r.id_padre === parentId)
      const parent = rows.find((r) => r.id === parentId)

      let saldo = 0

      const mappedChildren: CuentaPage[] = children.map((child) => {
        if (child.is_group) {
          const subNode = buildSubtree(child.id)
          saldo += subNode.saldo
          return subNode
        } else {
          const total = Number(child.saldo)
          saldo += total
          return {
            id: child.id,
            nombre: child.nombre,
            is_group: child.is_group,
            saldo: total,
            is_dollar: child.is_dollar,
          }
        }
      })

      return {
        id: parentId,
        nombre: parent?.nombre ?? "Sin nombre",
        saldo,
        is_group: parent?.is_group ?? false,
        children: mappedChildren,
      }
    }

    // 3. Generar la estructura final basada en las cuentas principales
    const data = rootAccounts.map((cuenta) => buildSubtree(cuenta.id))

    return { data }
  } catch (error) {
    console.error(error)
    throw new Error("No se pudieron obtener las cuentas.")
  }
}

export async function getCuentaById(id: string): Promise<{ data: Cuenta }> {
  try {
    const [data] = await db
      .select()
      .from(cuenta)
      .where(eq(cuenta.id, Number(id)))

    return { data }
  } catch (error) {
    throw new Error("No se pudo obtener la cuenta.")
  }
}

export async function getCuentasByTipo({
  tipo,
}: {
  tipo: TransaccionTipo
}): Promise<{
  data: SelectItemType[]
}> {
  try {
    const [config] = await db
      .select({
        id_cuenta_activos: ajustes.id_cuenta_activos,
        id_cuenta_ingresos: ajustes.id_cuenta_ingresos,
        id_cuenta_gastos: ajustes.id_cuenta_gastos,
      })
      .from(ajustes)
      .where(eq(ajustes.id, 1))

    if (!config) {
      return { data: [] }
    }

    const rootAccountId =
      tipo === "Ingreso"
        ? config.id_cuenta_ingresos
        : tipo === "Gasto"
          ? config.id_cuenta_gastos
          : config.id_cuenta_activos

    if (!rootAccountId) {
      return { data: [] }
    }

    const result = await db.execute(sql`
      WITH RECURSIVE descendientes AS (
        SELECT
          c.id,
          c.nombre,
          c.id_padre,
          c.is_group,
          ''::text AS ruta
        FROM cuenta c
        WHERE c.id = ${rootAccountId}
    
        UNION ALL
    
        SELECT
          c.id,
          c.nombre,
          c.id_padre,
          c.is_group,
          CASE
            WHEN d.ruta = '' THEN c.nombre::text
            ELSE (d.ruta || ' · ' || c.nombre)::text
          END AS ruta
        FROM cuenta c
        INNER JOIN descendientes d ON c.id_padre = d.id
      )
      SELECT
        CAST(id AS TEXT) AS value,
        ruta AS label
      FROM descendientes
      WHERE id <> ${rootAccountId}
        AND is_group = FALSE
      ORDER BY ruta ASC
    `)

    const rows = Array.isArray(result) ? result : result.rows

    const data: SelectItemType[] = rows.map((row) => ({
      value: String(row.value ?? ""),
      label: String(row.label ?? ""),
    }))

    return { data }
  } catch (error) {
    console.error(error)
    throw new Error("No se pudieron obtener las cuentas.")
  }
}

interface GetCuentasByTipoTransaccionParams {
  searchParams: SearchParamsProps
}

export async function getCuentasTransaccionCombobox({
  searchParams,
}: GetCuentasByTipoTransaccionParams): Promise<{ data: GroupedSelectResult }> {
  const tipo = searchParams.tipo as TransaccionTipo | undefined

  if (!tipo) {
    return {
      data: {
        cuentasOrigen: [],
        cuentasDestino: [],
      },
    }
  }

  try {
    const [{ data: activos }, { data: cuentasTipo }] = await Promise.all([
      getCuentasByTipo({ tipo: "Transferencia" }),
      getCuentasByTipo({ tipo }),
    ])

    const cuentasOrigen = tipo === "Gasto" ? activos : cuentasTipo
    const cuentasDestino = tipo === "Ingreso" ? activos : cuentasTipo

    return {
      data: {
        cuentasOrigen,
        cuentasDestino,
      },
    }
  } catch (error) {
    console.error(error)
    throw new Error("No se pudieron obtener las cuentas.")
  }
}

export async function getCuentasCombobox(): Promise<{
  data: SelectItemType[]
}> {
  try {
    const result = await db.execute(sql`
      WITH RECURSIVE cuenta_arbol AS (
        SELECT
          id,
          nombre,
          id_padre,
          nombre::text AS ruta
        FROM cuenta
        WHERE id_padre IS NULL

        UNION ALL

        SELECT
          cuenta.id,
          cuenta.nombre,
          cuenta.id_padre,
          (cuenta_arbol.ruta || ' · ' || cuenta.nombre)::text AS ruta
        FROM cuenta
        INNER JOIN cuenta_arbol ON cuenta.id_padre = cuenta_arbol.id
      )
      SELECT
        CAST(id AS TEXT) AS value,
        ruta AS label
      FROM cuenta_arbol
      ORDER BY ruta ASC
    `)

    const rows = Array.isArray(result) ? result : result.rows

    const data: SelectItemType[] = rows.map((row) => ({
      value: String(row.value ?? ""),
      label: String(row.label ?? ""),
    }))

    return { data }
  } catch (error) {
    console.error(error)
    throw new Error("No se pudieron obtener las cuentas.")
  }
}
