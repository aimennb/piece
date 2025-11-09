import { cookies } from "next/headers";

export type CartItem = {
  variantId: string;
  quantity: number;
};

const CART_COOKIE = "piece-cart";

export function getCart(): CartItem[] {
  const store = cookies().get(CART_COOKIE)?.value;
  if (!store) return [];
  try {
    const parsed = JSON.parse(store);
    if (Array.isArray(parsed)) {
      return parsed.filter((item) => item.variantId && item.quantity > 0);
    }
  } catch (error) {
    console.error("Invalid cart cookie", error);
  }
  return [];
}

export function setCart(items: CartItem[]) {
  cookies().set({
    name: CART_COOKIE,
    value: JSON.stringify(items),
    httpOnly: false,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production"
  });
}
