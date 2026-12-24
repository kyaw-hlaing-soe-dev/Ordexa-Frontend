import type { Inventory } from '../types/inventory.types'
export function sample(): Inventory {
  const locations = ['Yangon', 'Mandalay']
  const products = [
    ['Cotton tee', 'Apparel', 'TEE-BK-M', 'M', 'Black'],
    ['Cotton tee', 'Apparel', 'TEE-WH-L', 'L', 'White'],
    ['Canvas tote', 'Accessories', 'BAG-01', '', 'Sand'],
    ['Jasmine tea', 'Pantry', 'TEA-01', '100 g', ''],
    ['Cold brew', 'Pantry', 'BRW-01', '250 ml', ''],
    ['Travel mug', 'Accessories', 'MUG-01', '', 'Slate'],
  ].map(([name, category, sku, size, color], i) => ({
    name,
    category,
    sku,
    size,
    color,
    pack: 12,
    reorder: 10,
    policy: i === 3 || i === 4 ? ('FEFO' as const) : ('FIFO' as const),
  }))
  return {
    products,
    locations,
    suppliers: [
      { name: 'Delta Trading', lead: 3, moq: 12 },
      { name: 'Shwe Textiles', lead: 5, moq: 6 },
    ],
    lots: products.flatMap(({ sku }, i) =>
      locations.map((location, j) => ({
        sku,
        location,
        batch: 'B-' + (201 + i * 2 + j),
        serial: '',
        expiry: i === 3 ? '2030-08-01' : '',
        units: [
          [32, 18],
          [5, 2],
          [22, 4],
          [20, 32],
          [0, 0],
          [12, 7],
        ][i][j],
      })),
    ),
    purchases: [],
    sales: [
      {
        sku: products[0].sku,
        location: locations[0],
        picks: [{ lot: 0, units: 4 }],
        status: 'reserved',
      },
    ],
    returns: [],
  }
}
