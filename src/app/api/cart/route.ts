import { NextResponse } from "next/server";
import { z } from "zod";
import { cookies } from "next/headers";
import { rateLimit } from "@/lib/rate-limit";

const cartSchema = z.object({
  variantId: z.string(),
  quantity: z.number().int().positive().max(99)
});

const patchSchema = z.object({
  items: z.array(cartSchema)
});

const COOKIE = "piece-cart";

function readCart() {
  const value = cookies().get(COOKIE)?.value;
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function writeCart(cart: unknown) {
  cookies().set({
    name: COOKIE,
    value: JSON.stringify(cart),
    httpOnly: false,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/"
  });
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") ?? "anon";
  const limit = rateLimit(`${ip}:cart:add`, 60, 60_000);
  if (!limit.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const json = await request.json().catch(() => null);
  const parsed = cartSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const cart = readCart();
  const existing = cart.find((item: any) => item.variantId === parsed.data.variantId);
  if (existing) {
    existing.quantity = Math.min(99, existing.quantity + parsed.data.quantity);
  } else {
    cart.push(parsed.data);
  }
  writeCart(cart);
  return NextResponse.json({ cart });
}

export async function PATCH(request: Request) {
  const ip = request.headers.get("x-forwarded-for") ?? "anon";
  const limit = rateLimit(`${ip}:cart:update`, 60, 60_000);
  if (!limit.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const json = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  writeCart(parsed.data.items);
  return NextResponse.json({ cart: parsed.data.items });
}
