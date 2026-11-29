import cheeseChipsImg from '../assets/images/product_cheese_chips_1795926370622.jpg';
import colaBottleImg from '../assets/images/product_cola_bottle_1795926369777.jpg';
import milkPackImg from '../assets/images/product_milk_pack_1795926370601.jpg';
import instantNoodlesImg from '../assets/images/product_instant_noodles_1795926370531.jpg';
import cannedSardinesImg from '../assets/images/product_canned_sardines_1795926370669.jpg';
import coffeeSachetImg from '../assets/images/product_coffee_sachet_1795926371472.jpg';
import { SystemUser } from '../types';

const svgDataUri = (bg1: string, bg2: string, label: string, sublabel: string, accent: string, shape: 'box' | 'bottle' | 'bag' | 'bar') => {
  const iconMarkup =
    shape === 'bottle'
      ? `<rect x="86" y="42" width="28" height="14" rx="4" fill="${accent}"/><path d="M78 60 Q78 52 88 52 L112 52 Q122 52 122 60 L128 90 L128 158 Q128 168 118 168 L82 168 Q72 168 72 158 L72 90 Z" fill="#ffffff" stroke="${accent}" stroke-width="4"/><rect x="74" y="96" width="52" height="36" fill="${accent}" opacity="0.16"/>`
      : shape === 'bag'
      ? `<path d="M62 56 L138 56 L146 158 Q146 168 136 168 L64 168 Q54 168 54 158 Z" fill="#ffffff" stroke="${accent}" stroke-width="4"/><path d="M74 56 Q100 36 126 56" fill="none" stroke="${accent}" stroke-width="4"/><circle cx="100" cy="112" r="24" fill="${accent}" opacity="0.15"/>`
      : shape === 'bar'
      ? `<rect x="46" y="72" width="108" height="68" rx="14" fill="#ffffff" stroke="${accent}" stroke-width="4"/><rect x="56" y="82" width="88" height="48" rx="8" fill="${accent}" opacity="0.14"/>`
      : `<rect x="56" y="52" width="88" height="114" rx="10" fill="#ffffff" stroke="${accent}" stroke-width="4"/><rect x="66" y="64" width="68" height="46" rx="6" fill="${accent}" opacity="0.15"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="200" height="200" fill="url(#g)"/>
    ${iconMarkup}
    <text x="100" y="122" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="800" fill="#0f172a" text-anchor="middle">${label}</text>
    <text x="100" y="140" font-family="system-ui, -apple-system, sans-serif" font-size="10" font-weight="700" fill="${accent}" text-anchor="middle">${sublabel}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const DEMO_STORE_ID = 'demo-owner-01';

export const SAMPLE_SUPPLIERS = [
  {
    id: 'sup-bev',
    name: 'Metro Beverages & Coffee Corp.',
    contactPerson: 'Marco Villanueva',
    phone: '0917-555-0142',
    email: 'orders@metrobev.ph',
    storeId: DEMO_STORE_ID,
  },
  {
    id: 'sup-snacks',
    name: 'Golden Valley Snacks Distributors',
    contactPerson: 'Clarissa Mendoza',
    phone: '0918-442-8891',
    email: 'sales@goldenvalleysnacks.ph',
    storeId: DEMO_STORE_ID,
  },
  {
    id: 'sup-pantry',
    name: 'Luzon Pantry & Canned Wholesale',
    contactPerson: 'Roberto Dizon',
    phone: '0922-710-3304',
    email: 'supply@luzonpantry.ph',
    storeId: DEMO_STORE_ID,
  },
  {
    id: 'sup-dairy',
    name: 'Sunrise Dairy & Household Trading',
    contactPerson: 'Elena Bautista',
    phone: '0995-309-1120',
    email: 'elena@sunrisedairy.ph',
    storeId: DEMO_STORE_ID,
  },
];

export const SAMPLE_PRODUCTS = [
  {
    id: 'prod-cheese-chips',
    barcode: '4800016644110',
    name: 'Cheddar Cheese Corn Chips 40g',
    costPrice: 11.5,
    sellingPrice: 15,
    stockLevel: 36,
    category: 'Snacks',
    supplierId: 'sup-snacks',
    imageUrl: cheeseChipsImg,
    storeId: DEMO_STORE_ID,
  },
  {
    id: 'prod-cola-15l',
    barcode: '4801981116010',
    name: 'Sparkling Dark Cola 1.5L',
    costPrice: 58,
    sellingPrice: 70,
    stockLevel: 18,
    category: 'Drinks',
    supplierId: 'sup-bev',
    imageUrl: colaBottleImg,
    storeId: DEMO_STORE_ID,
  },
  {
    id: 'prod-milk-33g',
    barcode: '4800361390115',
    name: 'Lacto Pure Powdered Milk 33g',
    costPrice: 13,
    sellingPrice: 16,
    stockLevel: 48,
    category: 'Milk',
    supplierId: 'sup-dairy',
    imageUrl: milkPackImg,
    storeId: DEMO_STORE_ID,
  },
  {
    id: 'prod-noodles-120g',
    barcode: '4800092110221',
    name: 'Savory Stir-Fry Noodles 120g',
    costPrice: 11,
    sellingPrice: 14,
    stockLevel: 42,
    category: 'Groceries',
    supplierId: 'sup-pantry',
    imageUrl: instantNoodlesImg,
    storeId: DEMO_STORE_ID,
  },
  {
    id: 'prod-sardines-155g',
    barcode: '4800049720126',
    name: 'Ocean Harvest Sardines 155g',
    costPrice: 20.5,
    sellingPrice: 25,
    stockLevel: 28,
    category: 'Canned Goods',
    supplierId: 'sup-pantry',
    imageUrl: cannedSardinesImg,
    storeId: DEMO_STORE_ID,
  },
  {
    id: 'prod-coffee-20g',
    barcode: '4800194120089',
    name: 'Mocha Gold 3-in-1 Coffee 20g',
    costPrice: 7,
    sellingPrice: 10,
    stockLevel: 64,
    category: 'Drinks',
    supplierId: 'sup-bev',
    imageUrl: coffeeSachetImg,
    storeId: DEMO_STORE_ID,
  },
  {
    id: 'prod-crackers-250g',
    barcode: '4800092331046',
    name: 'Crispy Soda Crackers Tub 250g',
    costPrice: 42,
    sellingPrice: 50,
    stockLevel: 14,
    category: 'Biscuits',
    supplierId: 'sup-snacks',
    imageUrl: svgDataUri('#fef3c7', '#fde68a', 'CRACKERS', '250G PACK', '#d97706', 'box'),
    storeId: DEMO_STORE_ID,
  },
  {
    id: 'prod-rice-1kg',
    barcode: '4806502110012',
    name: 'Jasmine White Rice 1kg',
    costPrice: 48,
    sellingPrice: 56,
    stockLevel: 25,
    category: 'Rice & Grains',
    supplierId: 'sup-pantry',
    imageUrl: svgDataUri('#ecfdf5', '#d1fae5', 'JASMINE', '1KG RICE', '#059669', 'bag'),
    storeId: DEMO_STORE_ID,
  },
  {
    id: 'prod-soysauce-385ml',
    barcode: '4800024556016',
    name: 'Classic Soy Sauce 385ml',
    costPrice: 21,
    sellingPrice: 26,
    stockLevel: 4,
    category: 'Ingredients',
    supplierId: 'sup-pantry',
    imageUrl: svgDataUri('#f1f5f9', '#e2e8f0', 'SOY SAUCE', '385ML', '#334155', 'bottle'),
    storeId: DEMO_STORE_ID,
  },
  {
    id: 'prod-detergent-380g',
    barcode: '4800888140023',
    name: 'Fresh Laundry Detergent Bar 380g',
    costPrice: 23,
    sellingPrice: 28,
    stockLevel: 19,
    category: 'Household',
    supplierId: 'sup-dairy',
    imageUrl: svgDataUri('#eff6ff', '#dbeafe', 'LAUNDRY', '380G BAR', '#2563eb', 'bar'),
    storeId: DEMO_STORE_ID,
  },
  {
    id: 'prod-soap-90g',
    barcode: '4800888220046',
    name: 'Moisturizing Bath Soap 90g',
    costPrice: 29,
    sellingPrice: 35,
    stockLevel: 3,
    category: 'Personal Care',
    supplierId: 'sup-dairy',
    imageUrl: svgDataUri('#fdf2f8', '#fce7f3', 'BATH SOAP', '90G BAR', '#db2777', 'bar'),
    storeId: DEMO_STORE_ID,
  },
  {
    id: 'prod-water-500ml',
    barcode: '4800011220312',
    name: 'Purified Drinking Water 500ml',
    costPrice: 9.5,
    sellingPrice: 15,
    stockLevel: 40,
    category: 'Drinks',
    supplierId: 'sup-bev',
    imageUrl: svgDataUri('#ecfeff', '#cffafe', 'PURE WATER', '500ML', '#0891b2', 'bottle'),
    storeId: DEMO_STORE_ID,
  },
];

export const DEMO_USERS: Record<'owner' | 'cashier', SystemUser> = {
  owner: {
    id: DEMO_STORE_ID,
    username: 'demo-owner',
    name: "Tita Nena (Demo Owner)",
    role: 'owner',
    storeId: DEMO_STORE_ID,
  },
  cashier: {
    id: 'demo-cashier-01',
    username: 'demo-cashier',
    name: 'Carlo Reyes (Demo Cashier)',
    role: 'cashier',
    storeId: DEMO_STORE_ID,
  },
};

export function createInitialDemoCollections() {
  const now = Date.now();
  const hoursAgo = (h: number) => new Date(now - h * 3600 * 1000).toISOString();
  const daysAgo = (d: number) => new Date(now - d * 86400 * 1000).toISOString();

  return {
    products: SAMPLE_PRODUCTS.map((p) => ({ ...p, updatedAt: hoursAgo(2) })),
    suppliers: SAMPLE_SUPPLIERS.map((s) => ({ ...s, updatedAt: daysAgo(5) })),
    sales: [
      {
        id: 'sale-demo-01',
        orderId: 'ORD-88241A',
        items: [
          { productId: 'prod-cola-15l', name: 'Sparkling Dark Cola 1.5L', quantity: 2, price: 70 },
          { productId: 'prod-cheese-chips', name: 'Cheddar Cheese Corn Chips 40g', quantity: 3, price: 15 },
        ],
        subtotal: 165.18,
        tax: 19.82,
        total: 185,
        paymentMethod: 'cash',
        cashierId: 'demo-cashier-01',
        cashierName: 'Carlo Reyes',
        timestamp: hoursAgo(0.5),
        storeId: DEMO_STORE_ID,
      },
      {
        id: 'sale-demo-02',
        orderId: 'ORD-88239C',
        items: [
          { productId: 'prod-coffee-20g', name: 'Mocha Gold 3-in-1 Coffee 20g', quantity: 6, price: 10 },
          { productId: 'prod-milk-33g', name: 'Lacto Pure Powdered Milk 33g', quantity: 4, price: 16 },
          { productId: 'prod-crackers-250g', name: 'Crispy Soda Crackers Tub 250g', quantity: 1, price: 50 },
        ],
        subtotal: 155.36,
        tax: 18.64,
        total: 174,
        paymentMethod: 'e-wallet',
        cashierId: 'demo-cashier-01',
        cashierName: 'Carlo Reyes',
        timestamp: hoursAgo(1.5),
        storeId: DEMO_STORE_ID,
      },
      {
        id: 'sale-demo-03',
        orderId: 'ORD-88234K',
        items: [
          { productId: 'prod-rice-1kg', name: 'Jasmine White Rice 1kg', quantity: 3, price: 56 },
          { productId: 'prod-sardines-155g', name: 'Ocean Harvest Sardines 155g', quantity: 4, price: 25 },
          { productId: 'prod-noodles-120g', name: 'Savory Stir-Fry Noodles 120g', quantity: 5, price: 14 },
        ],
        subtotal: 301.79,
        tax: 36.21,
        total: 338,
        paymentMethod: 'cash',
        cashierId: DEMO_STORE_ID,
        cashierName: 'Tita Nena',
        timestamp: hoursAgo(3),
        storeId: DEMO_STORE_ID,
      },
      {
        id: 'sale-demo-04',
        orderId: 'ORD-88192M',
        items: [
          { productId: 'prod-detergent-380g', name: 'Fresh Laundry Detergent Bar 380g', quantity: 2, price: 28 },
          { productId: 'prod-water-500ml', name: 'Purified Drinking Water 500ml', quantity: 4, price: 15 },
        ],
        subtotal: 103.57,
        tax: 12.43,
        total: 116,
        paymentMethod: 'cash',
        cashierId: 'demo-cashier-01',
        cashierName: 'Carlo Reyes',
        timestamp: daysAgo(1),
        storeId: DEMO_STORE_ID,
      },
      {
        id: 'sale-demo-05',
        orderId: 'ORD-88140P',
        items: [
          { productId: 'prod-coffee-20g', name: 'Mocha Gold 3-in-1 Coffee 20g', quantity: 10, price: 10 },
          { productId: 'prod-noodles-120g', name: 'Savory Stir-Fry Noodles 120g', quantity: 8, price: 14 },
        ],
        subtotal: 189.29,
        tax: 22.71,
        total: 212,
        paymentMethod: 'e-wallet',
        cashierId: 'demo-cashier-01',
        cashierName: 'Carlo Reyes',
        timestamp: daysAgo(2),
        storeId: DEMO_STORE_ID,
      },
    ],
    purchases: [
      {
        id: 'po-demo-01',
        supplierId: 'sup-bev',
        items: [
          { productId: 'prod-cola-15l', name: 'Sparkling Dark Cola 1.5L', quantity: 24, cost: 58 },
          { productId: 'prod-coffee-20g', name: 'Mocha Gold 3-in-1 Coffee 20g', quantity: 80, cost: 7 },
        ],
        total: 1952,
        status: 'received',
        timestamp: daysAgo(2),
        storeId: DEMO_STORE_ID,
      },
      {
        id: 'po-demo-02',
        supplierId: 'sup-snacks',
        items: [
          { productId: 'prod-cheese-chips', name: 'Cheddar Cheese Corn Chips 40g', quantity: 40, cost: 11.5 },
          { productId: 'prod-crackers-250g', name: 'Crispy Soda Crackers Tub 250g', quantity: 16, cost: 42 },
        ],
        total: 1132,
        status: 'received',
        timestamp: daysAgo(3),
        storeId: DEMO_STORE_ID,
      },
      {
        id: 'po-demo-03',
        supplierId: 'sup-pantry',
        items: [
          { productId: 'prod-sardines-155g', name: 'Ocean Harvest Sardines 155g', quantity: 36, cost: 20.5 },
          { productId: 'prod-rice-1kg', name: 'Jasmine White Rice 1kg', quantity: 30, cost: 48 },
        ],
        total: 2178,
        status: 'received',
        timestamp: daysAgo(4),
        storeId: DEMO_STORE_ID,
      },
    ],
    customers: [
      { id: 'cust-01', name: 'Aling Rosa Mercado', phone: '0917-221-8890', points: 145, totalSpent: 2840 },
      { id: 'cust-02', name: 'Mang Jun Dela Cruz', phone: '0918-902-4411', points: 82, totalSpent: 1590 },
      { id: 'cust-03', name: 'Bea Santos', phone: '0995-611-3042', points: 210, totalSpent: 4120 },
    ],
    audit_log: [
      {
        id: 'log-01',
        action: 'RESTOCK_ORDER',
        details: 'Received 24x Sparkling Dark Cola 1.5L and 80x Mocha Gold Coffee from Metro Beverages',
        user: 'Tita Nena (Demo Owner)',
        type: 'update',
        timestamp: daysAgo(2),
        storeId: DEMO_STORE_ID,
      },
      {
        id: 'log-02',
        action: 'UPDATE_PRODUCT',
        details: 'Updated product price: Jasmine White Rice 1kg (₱56.00)',
        user: 'Tita Nena (Demo Owner)',
        type: 'update',
        timestamp: daysAgo(1),
        storeId: DEMO_STORE_ID,
      },
      {
        id: 'log-03',
        action: 'DEMO_READY',
        details: 'Loaded sample products, suppliers, pricing, and product photography for demo session',
        user: 'System',
        type: 'system',
        timestamp: hoursAgo(2),
        storeId: DEMO_STORE_ID,
      },
    ],
    settings: [
      {
        id: 'store',
        name: "Tita Nena's Sari-Sari Mart",
        address: '42 Mabini St., Brgy. San Isidro, Quezon City',
        phone: '0917-884-2090',
        logoUrl: '',
        taxRate: 0.12,
        managerPin: '1234',
        autoLogout: '30',
        gcashApiKey: 'demo-gcash-merchant-key',
        lowStockThreshold: 5,
        businessHours: '6:00 AM - 10:00 PM',
        receiptFootnote: 'Salamat sa pagbili! Come again soon!',
        storeId: DEMO_STORE_ID,
      },
    ],
    users: [
      DEMO_USERS.owner,
      {
        id: 'demo-admin-01',
        username: 'maria-mgr',
        uniqueUsername: `maria-mgr_${DEMO_STORE_ID}`,
        name: 'Maria Santos (Manager)',
        role: 'admin',
        storeId: DEMO_STORE_ID,
      },
      DEMO_USERS.cashier,
    ],
  };
}
