import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { once } from "node:events";
import type { Server } from "node:http";
import { randomUUID } from "node:crypto";
import app from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";
import { signToken } from "../src/modules/auth/auth.utils.js";

type Role = "CUSTOMER" | "SELLER" | "ADMIN";
type AuthUser = { id: string; role: Role };

const runId = randomUUID().replace(/-/g, "").slice(0, 10);
const createdUserIds: string[] = [];
const createdStoreIds: string[] = [];
const createdProductIds: string[] = [];
const createdCategoryIds: string[] = [];
const createdOrderIds: string[] = [];
let phoneCounter = 0;
const phoneSeed = Number.parseInt(runId.slice(0, 8), 16) % 100_000_000;
let server: Server | undefined;
let apiBase = "";

const fixtures: {
  customerA: AuthUser;
  customerB: AuthUser;
  inactiveCustomer: AuthUser;
  sellerA: AuthUser;
  sellerB: AuthUser;
  admin: AuthUser;
  storeA: { id: string; slug: string };
  storeB: { id: string; slug: string };
  productA: { id: string };
  stockVariant: { id: string };
  orderA: { id: string };
  orderB: { id: string };
  duplicateTransactionOrder: { id: string };
} = {} as never;

async function createUser(role: Role, active = true): Promise<AuthUser> {
  phoneCounter += 1;
  const suffix = String((phoneSeed + phoneCounter) % 100_000_000).padStart(8, "0");
  const user = await prisma.user.create({
    data: {
      name: "Integration " + role + " " + suffix,
      email: "integration." + runId + "." + suffix + "@example.test",
      phone: "017" + suffix,
      password: "not-used-by-these-authentication-tests",
      role,
      isActive: active,
    },
  });
  createdUserIds.push(user.id);
  return { id: user.id, role: user.role as Role };
}

async function createStore(sellerId: string, suffix: string, published = true) {
  const store = await prisma.store.create({
    data: {
      sellerId,
      slug: "integration-" + runId + "-" + suffix,
      displayName: "Integration Store " + suffix,
      description: "Temporary integration test store",
      status: published ? "ACTIVE" : "DRAFT",
      isPublished: published,
      tradeLicenseNo: "PRIVATE-LICENSE-" + suffix,
      nidNumber: "PRIVATE-NID-" + suffix,
      verificationNote: "PRIVATE-VERIFICATION-NOTE-" + suffix,
      verificationStatus: "VERIFIED",
      verifiedAt: new Date(),
      homeDistrict: "Sylhet",
      insideDistrictCost: 55,
      outsideDistrictCost: 130,
    },
  });
  createdStoreIds.push(store.id);
  return { id: store.id, slug: store.slug };
}

async function createOrder(
  userId: string,
  storeId: string,
  method: "CASH_ON_DELIVERY" | "BKASH" | "NAGAD",
) {
  const group = await prisma.orderGroup.create({
    data: {
      groupNumber: "TEST-GROUP-" + randomUUID(),
      userId,
      subtotal: 100,
      shippingCost: 0,
      total: 100,
    },
  });
  const order = await prisma.order.create({
    data: {
      orderNumber: "TEST-ORDER-" + randomUUID(),
      orderGroupId: group.id,
      storeId,
      userId,
      subtotal: 100,
      shippingCost: 0,
      total: 100,
      shippingName: "Integration Customer",
      shippingPhone: "01712345678",
      shippingAddress: "Test Road",
      shippingCity: "Sylhet",
      shippingDistrict: "Sylhet",
      payments: { create: { method, amount: 100 } },
    },
  });
  createdOrderIds.push(order.id);
  return { id: order.id };
}

async function request(path: string, user?: AuthUser, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  if (user) {
    headers.set(
      "cookie",
      "token=" + signToken({ userId: user.id, role: user.role }),
    );
  }
  if (init.body !== undefined) {
    headers.set("content-type", "application/json");
  }
  return fetch(apiBase + path, { ...init, headers });
}

describe("PostgreSQL-backed API security and checkout integration", () => {
  before(async () => {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL must point to a dedicated integration-test database");
    }
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      throw new Error("JWT_SECRET must contain at least 32 characters for integration tests");
    }

    fixtures.customerA = await createUser("CUSTOMER");
    fixtures.customerB = await createUser("CUSTOMER");
    fixtures.inactiveCustomer = await createUser("CUSTOMER", false);
    fixtures.sellerA = await createUser("SELLER");
    fixtures.sellerB = await createUser("SELLER");
    fixtures.admin = await createUser("ADMIN");

    fixtures.storeA = await createStore(fixtures.sellerA.id, "a");
    fixtures.storeB = await createStore(fixtures.sellerB.id, "b");

    const category = await prisma.category.create({
      data: {
        name: "Integration Category " + runId,
        slug: "integration-category-" + runId,
        icon: "package",
      },
    });
    createdCategoryIds.push(category.id);

    const product = await prisma.product.create({
      data: {
        storeId: fixtures.storeA.id,
        categoryId: category.id,
        name: "Single-stock integration product",
        slug: "single-stock-" + runId,
        description: "Temporary product used to test concurrent checkout",
        status: "ACTIVE",
      },
    });
    createdProductIds.push(product.id);
    fixtures.productA = { id: product.id };

    const variant = await prisma.productVariant.create({
      data: {
        productId: product.id,
        sku: "TEST-SKU-" + runId,
        price: 100,
        stock: 1,
      },
    });
    fixtures.stockVariant = { id: variant.id };

    fixtures.orderA = await createOrder(
      fixtures.customerA.id,
      fixtures.storeA.id,
      "CASH_ON_DELIVERY",
    );
    fixtures.orderB = await createOrder(
      fixtures.customerB.id,
      fixtures.storeB.id,
      "BKASH",
    );
    fixtures.duplicateTransactionOrder = await createOrder(
      fixtures.customerA.id,
      fixtures.storeA.id,
      "NAGAD",
    );

    server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address();
    if (!address || typeof address === "string") {
      throw new Error("Could not determine integration test server address");
    }
    apiBase = "http://127.0.0.1:" + address.port;
  });

  after(async () => {
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server!.close((error) => (error ? reject(error) : resolve()));
      });
    }

    // Checkout requests create records inside the service, so include every
    // order belonging to our test users, not just the fixture orders above.
    const testOrders = createdUserIds.length
      ? await prisma.order.findMany({
          where: { userId: { in: createdUserIds } },
          select: { id: true },
        })
      : [];
    const cleanupOrderIds = [
      ...new Set([...createdOrderIds, ...testOrders.map((order) => order.id)]),
    ];

    if (cleanupOrderIds.length) {
      await prisma.payment.deleteMany({
        where: { orderId: { in: cleanupOrderIds } },
      });
      await prisma.orderItem.deleteMany({
        where: { orderId: { in: cleanupOrderIds } },
      });
      await prisma.order.deleteMany({
        where: { id: { in: cleanupOrderIds } },
      });
    }
    if (createdUserIds.length) {
      await prisma.orderGroup.deleteMany({
        where: { userId: { in: createdUserIds } },
      });
    }
    if (createdProductIds.length) {
      await prisma.productVariant.deleteMany({ where: { productId: { in: createdProductIds } } });
      await prisma.productImage.deleteMany({ where: { productId: { in: createdProductIds } } });
      await prisma.product.deleteMany({ where: { id: { in: createdProductIds } } });
    }
    if (createdCategoryIds.length) {
      await prisma.category.deleteMany({ where: { id: { in: createdCategoryIds } } });
    }
    if (createdStoreIds.length) {
      await prisma.store.deleteMany({ where: { id: { in: createdStoreIds } } });
    }
    if (createdUserIds.length) {
      await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } });
    }
    await prisma.$disconnect();
  });

  it("requires authentication and the ADMIN role for admin endpoints", async () => {
    const anonymous = await request("/api/admin/orders");
    assert.equal(anonymous.status, 401);

    const customer = await request("/api/admin/orders", fixtures.customerA);
    assert.equal(customer.status, 403);

    const seller = await request("/api/admin/orders", fixtures.sellerA);
    assert.equal(seller.status, 403);

    const admin = await request("/api/admin/orders", fixtures.admin);
    assert.equal(admin.status, 200);
  });

  it("isolates customer orders and seller-owned resources", async () => {
    const ownOrder = await request(
      "/api/orders/" + fixtures.orderA.id,
      fixtures.customerA,
    );
    assert.equal(ownOrder.status, 200);

    const anotherCustomersOrder = await request(
      "/api/orders/" + fixtures.orderB.id,
      fixtures.customerA,
    );
    assert.equal(anotherCustomersOrder.status, 404);

    const customerOrderList = await request("/api/orders", fixtures.customerA);
    assert.equal(customerOrderList.status, 200);
    const customerOrders = (await customerOrderList.json()) as Array<{ id: string }>;
    assert.deepEqual(customerOrders.map((order) => order.id).sort(), [fixtures.orderA.id, fixtures.duplicateTransactionOrder.id].sort());

    const sellerBOrdersResponse = await request(
      "/api/orders/seller",
      fixtures.sellerB,
    );
    assert.equal(sellerBOrdersResponse.status, 200);
    const sellerBOrders = (await sellerBOrdersResponse.json()) as {
      orders: Array<{ id: string }>;
    };
    assert.deepEqual(sellerBOrders.orders.map((order) => order.id), [fixtures.orderB.id]);

    const unauthorizedProductEdit = await request(
      "/api/products/" + fixtures.productA.id,
      fixtures.sellerB,
      { method: "PATCH", body: JSON.stringify({ name: "Unauthorized change" }) },
    );
    assert.equal(unauthorizedProductEdit.status, 404);

    const unauthorizedOrderTransition = await request(
      "/api/orders/" + fixtures.orderA.id + "/status",
      fixtures.sellerB,
      { method: "PATCH", body: JSON.stringify({ status: "CONFIRMED" }) },
    );
    assert.equal(unauthorizedOrderTransition.status, 404);

    const unchangedProduct = await prisma.product.findUniqueOrThrow({
      where: { id: fixtures.productA.id },
    });
    assert.equal(unchangedProduct.name, "Single-stock integration product");
  });

  it("does not expose private seller verification data from public storefronts", async () => {
    const response = await request("/api/stores/" + fixtures.storeA.slug);
    assert.equal(response.status, 200);

    const body = (await response.json()) as Record<string, unknown>;
    const serialized = JSON.stringify(body);
    assert.equal(body.sellerId, undefined);
    assert.equal(body.nidNumber, undefined);
    assert.equal(body.tradeLicenseNo, undefined);
    assert.equal(body.verificationNote, undefined);
    assert.equal(body.verifiedBy, undefined);
    assert.equal(serialized.includes("PRIVATE-NID-a"), false);
    assert.equal(serialized.includes("PRIVATE-LICENSE-a"), false);
    assert.equal(serialized.includes("PRIVATE-VERIFICATION-NOTE-a"), false);
  });

  it("rejects inactive accounts even when they present a valid signed token", async () => {
    const response = await request("/api/orders", fixtures.inactiveCustomer);
    assert.equal(response.status, 401);
  });

  it("enforces payment-proof ownership, unique transaction IDs and admin verification", async () => {
    const foreignProof = await request(
      "/api/orders/" + fixtures.orderB.id + "/payment-proof",
      fixtures.customerA,
      {
        method: "POST",
        body: JSON.stringify({
          transactionId: "FOREIGN-" + runId,
          senderNumber: "01712345678",
        }),
      },
    );
    assert.equal(foreignProof.status, 404);

    const submittedProof = await request(
      "/api/orders/" + fixtures.orderB.id + "/payment-proof",
      fixtures.customerB,
      {
        method: "POST",
        body: JSON.stringify({
          transactionId: "TXN-" + runId,
          senderNumber: "01712345678",
        }),
      },
    );
    assert.equal(submittedProof.status, 200);

    const duplicateProof = await request(
      "/api/orders/" + fixtures.duplicateTransactionOrder.id + "/payment-proof",
      fixtures.customerA,
      {
        method: "POST",
        body: JSON.stringify({
          transactionId: "TXN-" + runId,
          senderNumber: "01712345678",
        }),
      },
    );
    assert.equal(duplicateProof.status, 409);

    const sellerVerification = await request(
      "/api/orders/" + fixtures.orderB.id + "/verify-payment",
      fixtures.sellerA,
      { method: "POST" },
    );
    assert.equal(sellerVerification.status, 403);

    const adminVerification = await request(
      "/api/orders/" + fixtures.orderB.id + "/verify-payment",
      fixtures.admin,
      { method: "POST" },
    );
    assert.equal(adminVerification.status, 200);

    const storedPayment = await prisma.payment.findFirstOrThrow({
      where: { orderId: fixtures.orderB.id },
    });
    assert.equal(storedPayment.status, "VERIFIED");

    const repeatedVerification = await request(
      "/api/orders/" + fixtures.orderB.id + "/verify-payment",
      fixtures.admin,
      { method: "POST" },
    );
    assert.equal(repeatedVerification.status, 409);
  });

  it("does not oversell a one-unit product when two customers check out concurrently", async () => {
    const checkoutBody = {
      shippingName: "Integration Customer",
      shippingPhone: "01712345678",
      shippingAddress: "Test Road",
      shippingCity: "Sylhet",
      shippingDistrict: "Sylhet",
      paymentMethod: "CASH_ON_DELIVERY",
      variantId: fixtures.stockVariant.id,
      quantity: 1,
    };

    const [first, second] = await Promise.all([
      request("/api/orders/buy-now", fixtures.customerA, {
        method: "POST",
        body: JSON.stringify(checkoutBody),
      }),
      request("/api/orders/buy-now", fixtures.customerB, {
        method: "POST",
        body: JSON.stringify(checkoutBody),
      }),
    ]);

    assert.deepEqual([first.status, second.status].sort((a, b) => a - b), [201, 409]);

    const variant = await prisma.productVariant.findUniqueOrThrow({
      where: { id: fixtures.stockVariant.id },
    });
    assert.equal(variant.stock, 0);

    const soldUnits = await prisma.orderItem.count({
      where: { variantId: fixtures.stockVariant.id },
    });
    assert.equal(soldUnits, 1);
  });
});
