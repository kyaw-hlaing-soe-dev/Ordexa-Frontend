import type { operations } from '@/shared/api/generated/schema'
export type Change = operations['previewCorrection']['requestBody']['content']['application/json']
export type Profile =
  operations['getCustomer']['responses'][200]['content']['application/json']['data']
export type Buyer =
  operations['createCustomer']['responses'][201]['content']['application/json']['data']
export type PastOrder = Profile['history']['rows'][number]
export type Address = Buyer['addresses'][number]
export type Review =
  operations['previewCorrection']['responses'][201]['content']['application/json']['data']
