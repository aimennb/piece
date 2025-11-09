import { GET } from "./route";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    product: {
      findMany: vi.fn().mockResolvedValue([
        {
          id: "1",
          name: "Produit A",
          slug: "produit-a",
          sku: "SKU-1",
          oemRef: null,
          brandId: null,
          brand: { id: "b1", name: "Marque", slug: "marque" },
          description: "",
          images: { urls: [] },
          specs: null,
          variants: [
            { id: "v1", priceCents: 1000, currency: "EUR", stock: 2, status: "ACTIVE" }
          ]
        }
      ])
    }
  }
}));

vi.mock("@/lib/rate-limit", () => ({
  rateLimit: () => ({ success: true })
}));

describe("GET /api/products", () => {
  it("returns product list", async () => {
    const response = await GET(new Request("https://example.com/api/products"));
    const data = await response.json();
    expect(response.status).toBe(200);
    expect(data.products).toHaveLength(1);
    expect(data.products[0].name).toBe("Produit A");
  });
});
