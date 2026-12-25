export interface Product {
  sku: string
  name: string
  category: string
  size: string
  color: string
  /** Internal low-stock threshold. It is not part of the product form. */
  reorder: number
  pack: number
  policy: 'FIFO' | 'FEFO'
}
export interface Lot {
  sku: string
  location: string
  batch: string
  serial: string
  expiry: string
  units: number
}
export interface Supplier {
  name: string
  lead: number
  moq: number
}
export interface Purchase {
  supplier: string
  sku: string
  location: string
  units: number
  received: number
  cancelled: boolean
}
export interface Pick {
  lot: number
  units: number
}
export interface Sale {
  sku: string
  location: string
  picks: Pick[]
  status: 'reserved' | 'packed' | 'confirmed' | 'sold' | 'cancelled'
}
export interface Return {
  sale: number
  lot: number
  units: number
  reason: string
  status: 'pending' | 'restocked' | 'writtenOff'
}
export interface Inventory {
  products: Product[]
  suppliers: Supplier[]
  locations: string[]
  lots: Lot[]
  purchases: Purchase[]
  sales: Sale[]
  returns: Return[]
}
