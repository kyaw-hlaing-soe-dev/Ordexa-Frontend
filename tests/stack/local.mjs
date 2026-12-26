import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import assert from 'node:assert/strict'

const target = process.env.ORDEXA_STACK_API
assert(target && /^http:\/\/127\.0\.0\.1:\d+$/.test(target))
process.chdir(fileURLToPath(new URL('../../', import.meta.url)))
// The fixture lives only in this loopback Vite process. No changes to the app's auth provider.
const server = await createServer({
  define: { 'import.meta.env.VITE_CLERK_PUBLISHABLE_KEY': JSON.stringify('pk_test_fixture') },
  server: { port: 5195, strictPort: true, host: '127.0.0.1', proxy: { '/api': { target } } },
  plugins: [
    {
      name: 'test-session',
      enforce: 'pre',
      resolveId(source) {
        if (source === '@clerk/react') return '\0test-session'
      },
      load(id) {
        if (id !== '\0test-session') return
        return `
      export const ClerkProvider=({children})=>children
      export const SignIn=()=>null, SignUp=SignIn, CreateOrganization=SignIn, OrganizationSwitcher=SignIn, UserButton=SignIn
      export const useClerk=()=>({session:null}), TaskChooseOrganization=SignIn
      export const useAuth=()=>({isLoaded:true,isSignedIn:true,...window.testIdentity,getToken:async()=>window.testIdentity.token})
      `
      },
    },
  ],
})
await server.listen()
try {
  if (process.env.ORDEXA_MANUAL_TEST) await import('./manual.mjs')
  else if (process.env.ORDEXA_PILOT_TEST) await import('./pilot.mjs')
  else await import('./owner.mjs')
} finally {
  await server.close()
}
