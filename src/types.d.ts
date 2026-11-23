import { CuentaTipo, SearchFields, TransaccionTipo } from "./lib/tipos"

export interface ServerStatus {
  success: boolean | undefined
  title: string
  description?: string
}

export type SortOrder = "asc" | "desc"

export interface SearchParamsProps {
  id?: string
  search?: string
  search_field?: SearchFields
  // orderBy?: string
  // direction?: SortOrder
  page?: string
  limit?: string
  // date range
  from?: string
  to?: string
  id_categoria?: string
  tipo?: TransaccionTipo
  cuenta_tipo?: CuentaTipo
  monto?: string
  origen?: string
  destino?: string
  descripcion?: string
}

export interface PageProps {
  params: Promise<{
    id: string
  }>
  searchParams: Promise<SearchParamsProps>
}

export interface SelectItemType {
  value: string
  label: string
}

export type GroupedSelectResult = {
  cuentasOrigen: SelectItemType[]
  cuentasDestino: SelectItemType[]
}

export interface Cuenta {
  id: number
  nombre: string
  id_padre?: number | null
  is_group: boolean
  is_dollar?: boolean
}

export interface CuentaPage extends Cuenta {
  saldo: number
  children?: CuentaPage[] | undefined
}

export interface TransaccionById {
  id: number
  tipo: TransaccionTipo
  fecha: string
  monto: string
  id_cuenta_origen: number
  id_cuenta_destino: number
  descripcion: string | null
}

export interface TransaccionTablaType {
  id: number
  tipo: TransaccionTipo
  fecha: string
  monto: string
  categoria_origen: string
  cuenta_origen: string
  categoria_destino: string
  cuenta_destino: string
  descripcion: string | null
}

export interface PlantillaTable {
  id: number
  tipo: TransaccionTipo
  nombre: string
  monto: string
  categoria_origen: string
  cuenta_origen: string
  categoria_destino: string
  cuenta_destino: string
  descripcion: string | null
}

interface PlantillaPage {
  tipo: TransaccionTipo
  items: {
    nombre: string
    monto: string
    id_cuenta_origen: number
    id_cuenta_destino: number
    descripcion: string | null
  }[]
}

interface PlantillaById {
  id: number
  tipo: TransaccionTipo
  nombre: string
  monto: string
  id_cuenta_origen: number
  id_cuenta_destino: number
  descripcion: string | null
}

export interface Arqueo {
  id: number
  id_cuenta: number
  saldo: number
  total?: number
}

export interface ArqueoById extends Arqueo {
  dolar_100: string | null
  dolar_50: string | null
  dolar_20: string | null
  dolar_10: string | null
  dolar_5: string | null
  dolar_2: string | null
  dolar_1: string | null
  nio_1000: string | null
  nio_500: string | null
  nio_200: string | null
  nio_100: string | null
  nio_50: string | null
  nio_20: string | null
  nio_10: string | null
  nio_5: string | null
  nio_1: string | null
  nio_050: string | null
  nio_025: string | null
  nio_010: string | null
}

export interface ArqueoPage extends Arqueo {
  cuenta: string
}

export interface Ajustes {
  id: number
  cambio_dolar: string
  id_cuenta_efectivo: number
  id_cuenta_activos: number
  id_cuenta_ingresos: number
  id_cuenta_gastos: number
}

export interface PageWrapperType {
  id?: string
  searchParams: SearchParamsProps
}

export interface User {
  id: string
  createdAt: Date
  updatedAt: Date
  email: string
  emailVerified: boolean
  name: string
  image?: string | null | undefined | undefined
  role: string
}
