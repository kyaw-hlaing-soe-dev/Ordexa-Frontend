import { apiClient } from '@/shared/api/client'
import { isDemoWorkspace } from '@/shared/constants/app.constants'
import { profileSchema, type Profile } from '../schemas/business-profile.schema'

function openDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('ordexa-demo-profiles', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('profiles')
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error('Database blocked'))
    request.onsuccess = () => resolve(request.result)
  })
}

async function record(id: string, profile?: Profile) {
  const db = await openDatabase()
  try {
    return await new Promise<unknown>((resolve, reject) => {
      const transaction = db.transaction('profiles', profile ? 'readwrite' : 'readonly')
      const store = transaction.objectStore('profiles')
      const request = profile ? store.put(profile, id) : store.get(id)
      transaction.oncomplete = () => resolve(request.result)
      transaction.onabort = () => reject(transaction.error)
    })
  } finally {
    db.close()
  }
}

export async function loadProfile(id: string) {
  if (!isDemoWorkspace(id))
    return profileSchema
      .nullable()
      .parse((await apiClient.get<{ data: unknown }>('/businesses/' + id + '/profile')).data)
  const result = await record(id)
  if (result === undefined) return null
  const parsed = profileSchema.safeParse(result)
  if (!parsed.success) throw new InvalidProfile()
  return parsed.data
}
export class InvalidProfile extends Error {}

export async function saveProfile(id: string, profile: Profile) {
  const products = [...new Set(profile.products.map((item) => item.name).filter(Boolean))].map(
    (name) => ({ name }),
  )
  const saved = profileSchema.parse({ ...profile, products })
  if (!isDemoWorkspace(id))
    return profileSchema.parse(
      (await apiClient.patch<{ data: unknown }>('/businesses/' + id + '/profile', saved)).data,
    )
  await record(id, saved)
  return saved
}
