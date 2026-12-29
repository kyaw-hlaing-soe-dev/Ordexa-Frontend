process.env.ORDEXA_MANUAL_TEST = '1'
process.env.VITE_INVENTORY_PILOT = process.env.ORDEXA_VISUAL_QA ? 'false' : 'true'
process.env.VITE_MANUAL_ORDERS = 'true'
await import('./local.mjs')
