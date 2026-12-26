import { createCustomer, updateCustomer } from './customers.api'
export async function saveCustomer(id: string, values: FormData, customerId?: string) {
  const input = Object.fromEntries(values)
  if (customerId)
    return updateCustomer(id, customerId, {
      name: String(input.name),
      phone: input.phone ? String(input.phone) : null,
      address: input.address ? String(input.address) : null,
    })
  return createCustomer(id, {
    name: String(input.name),
    phone: input.phone ? String(input.phone) : undefined,
    address: input.address ? String(input.address) : undefined,
  })
}
