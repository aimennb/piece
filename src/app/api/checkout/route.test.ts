import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

const mockVariants = [
  {
    id: "v1",
    productId: "p1",
    sku: "SKU-1",
    priceCents: 1500,
    currency: "EUR",
    stock: 5,
    attributes: { weightKg: 2 },
    product: {
      id: "p1",
      name: "Produit",
      slug: "produit",
      sku: "SKU-1",
      oemRef: null,
      brandId: null,
      description: "",
      images: { urls: [] },
      specs: null,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  }
];

vi.mock("@/lib/prisma", () => ({
  prisma: {
    variant: {
      findMany: vi.fn().mockResolvedValue(mockVariants)
    }
  }
}));

const create = vi.fn().mockResolvedValue({ client_secret: "pi_123" });

vi.mock("@/lib/stripe", () => ({
  getStripe: () => ({
    paymentIntents: {
      create
    }
  })
}));

vi.mock("@/lib/rate-limit", () => ({
  rateLimit: () => ({ success: true })
}));

beforeEach(() => {
  process.env.STRIPE_SECRET_KEY = "sk_test";
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("POST /api/checkout", () => {
  it("creates a payment intent", async () => {
    const request = new Request("https://example.com/api/checkout", {
      method: "POST",
      body: JSON.stringify({ items: [{ id: "v1", quantity: 2 }] }),
      headers: { "Content-Type": "application/json" }
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(create).toHaveBeenCalled();
    const args = create.mock.calls[0][0];
    expect(args.metadata.cart).toBeDefined();
    expect(data.clientSecret).toBe("pi_123");
    expect(data.amount).toBeGreaterThan(0);
  });
});
