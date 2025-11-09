import { render, screen } from "@testing-library/react";
import { ProductCard } from "./product-card";
import { Product, Variant } from "@prisma/client";
import React from "react";

vi.mock("next/image", () => ({
  __esModule: true,
  default: (props: any) => {
    return React.createElement("img", props);
  }
}));

vi.mock("@/components/add-to-cart", () => ({
  AddToCart: ({ variantId }: { variantId: string }) => <button>Ajouter {variantId}</button>
}));

const baseProduct = {
  id: "1",
  name: "Plaquette de frein",
  slug: "plaquette",
  sku: "SKU-1",
  oemRef: "OEM-1",
  brandId: null,
  description: "",
  images: { urls: [] },
  specs: null,
  createdAt: new Date(),
  updatedAt: new Date()
} as Product;

const baseVariant = {
  id: "v1",
  productId: "1",
  sku: "SKU-1-A",
  priceCents: 1000,
  currency: "EUR",
  stock: 3,
  status: "ACTIVE",
  attributes: null
} as unknown as Variant;

describe("ProductCard", () => {
  it("renders product information", () => {
    render(
      <ProductCard
        product={{ ...baseProduct, brand: { name: "Bosch", id: "b1", slug: "bosch" } as any }}
        variant={baseVariant}
      />
    );

    expect(screen.getByText("Plaquette de frein")).toBeInTheDocument();
    expect(screen.getByText("Bosch")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Ajouter/ })).toBeInTheDocument();
  });
});
