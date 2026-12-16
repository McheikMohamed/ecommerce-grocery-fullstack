import { Page } from '@playwright/test';

export const batches = [
  {
    idBatch: 100,
    pricePerUnit: 3.5,
    product: {
      idProduct: 10,
      name: 'Pommes Gala',
      description: 'Pommes biologiques',
      productType: { libelle: 'Fruits' },
      unit: { name: 'kg' },
    },
    receiptDate: '2026-01-15',
    quantity: 7,
    status: 'available',
  },
  {
    idBatch: 101,
    pricePerUnit: 2,
    product: {
      idProduct: 11,
      name: 'Carottes',
      description: 'Carottes fraiches',
      productType: { libelle: 'Legumes' },
      unit: { name: 'kg' },
    },
    receiptDate: '2026-01-16',
    quantity: 5,
    status: 'approved',
  },
  {
    idBatch: 102,
    pricePerUnit: 4,
    product: {
      idProduct: 12,
      name: 'Courgettes',
      description: 'Courgettes locales',
      productType: { libelle: 'Legumes' },
      unit: { name: 'kg' },
    },
    receiptDate: '2026-01-17',
    quantity: 4,
    status: 'refused',
    rejectionReason: 'Qualite insuffisante',
  },
  {
    idBatch: 103,
    pricePerUnit: 1.5,
    product: {
      idProduct: 13,
      name: 'Salade',
      description: 'Salade de saison',
      productType: { libelle: 'Legumes' },
      unit: { name: 'piece' },
    },
    receiptDate: '2026-01-18',
    quantity: 8,
    status: 'waiting',
  },
  {
    idBatch: 104,
    pricePerUnit: 3,
    product: {
      idProduct: 14,
      name: 'Poires',
      description: 'Poires locales',
      productType: { libelle: 'Fruits' },
      unit: { name: 'kg' },
    },
    receiptDate: '2026-01-19',
    quantity: 6,
    status: 'removed',
  },
];

type CartItem = {
  batch: (typeof batches)[number];
  quantity: number;
};

type SetupOptions = {
  role?: 'CLIENT' | 'MANAGER' | 'PRODUCER' | 'DEVELOPER';
  initialCart?: CartItem[];
};

export const setupE2E = async (
  page: Page,
  { role = 'CLIENT', initialCart = [] }: SetupOptions = {},
) => {
  const user = {
    userId: 'e2e-user',
    email: 'e2e@example.com',
    firstName: 'Alex',
    lastName: 'Test',
    role,
    token: 'e2e-token',
  };
  await page.addInitScript((authenticatedUser) => {
    localStorage.setItem(
      'authenticatedUser',
      JSON.stringify(authenticatedUser),
    );
  }, user);

  let cart = initialCart.map((item) => ({ ...item }));
  let productTypes = ['Fruits', 'Legumes'];

  await page.route('**/api/**', async (route) => {
    const request = route.request();
    const { pathname } = new URL(request.url());
    const method = request.method();

    if (method === 'GET' && pathname === '/api/auths/account') {
      return route.fulfill({
        json: { ...user, phoneNumber: '0123456789' },
      });
    }

    if (method === 'PATCH' && pathname === '/api/auths/updatePassword') {
      const body = request.postDataJSON() as { oldPassword: string };
      return route.fulfill({
        status: body.oldPassword === 'CurrentPassword1!' ? 204 : 400,
      });
    }

    if (method === 'GET' && pathname === '/api/batches/all') {
      return route.fulfill({ json: batches });
    }

    if (method === 'GET' && pathname === '/api/batches/products') {
      return route.fulfill({ json: batches.map((batch) => batch.product) });
    }

    if (
      method === 'PATCH' &&
      /^\/api\/batches\/\d+\/status$/.test(pathname)
    ) {
      return route.fulfill({ status: 204 });
    }

    if (method === 'GET' && pathname === '/api/productTypes') {
      return route.fulfill({
        json: productTypes.map((libelle) => ({ libelle })),
      });
    }

    if (method === 'GET' && pathname === '/api/batches/productTypes') {
      return route.fulfill({
        json: productTypes.map((libelle) => ({ libelle })),
      });
    }

    if (method === 'POST' && pathname === '/api/batches/AddProductTypes') {
      const { libelle } = request.postDataJSON() as { libelle: string };
      productTypes = [...productTypes, libelle];
      return route.fulfill({ json: { libelle } });
    }

    if (method === 'GET' && pathname === '/api/carts/') {
      return route.fulfill({ json: cart });
    }

    if (method === 'POST' && pathname === '/api/carts/add') {
      const { idBatch, quantity } = request.postDataJSON() as {
        idBatch: number;
        quantity: number;
      };
      const batch = batches.find((item) => item.idBatch === idBatch);
      if (batch) cart = [...cart, { batch, quantity }];
      return route.fulfill({ status: 204 });
    }

    if (method === 'PATCH' && pathname.startsWith('/api/carts/updateQuantity/')) {
      const idBatch = Number(pathname.split('/').pop());
      const { quantity } = request.postDataJSON() as { quantity: number };
      cart = cart.map((item) =>
        item.batch.idBatch === idBatch ? { ...item, quantity } : item,
      );
      return route.fulfill({ status: 204 });
    }

    if (method === 'DELETE' && pathname.startsWith('/api/carts/delete/')) {
      const idBatch = Number(pathname.split('/').pop());
      cart = cart.filter((item) => item.batch.idBatch !== idBatch);
      return route.fulfill({ status: 204 });
    }

    return route.fulfill({ json: [] });
  });
};
