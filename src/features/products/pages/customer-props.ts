export type Props = {
  shop: string
  t: (en: string, my: string) => string
  done: (id?: string) => void
}
