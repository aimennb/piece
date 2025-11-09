import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { getStripe } from "@/lib/stripe";

const itemSchema = z.object({
  id: z.string(),
  quantity: z.number().int().positive().max(99)
});

const bodySchema = z.object({
  items: z.array(itemSchema)
});

function computeShipping(weightKg: number) {
  if (weightKg <= 1) return 500;
  if (weightKg <= 5) return 900;
  if (weightKg <= 10) return 1500;
  return 2500;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") ?? "anon";
  const limit = rateLimit(`${ip}:checkout:create`, 20, 60_000);
  if (!limit.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const json = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const variants = await prisma.variant.findMany({
    where: { id: { in: parsed.data.items.map((item) => item.id) } },
    include: { product: true }
  });

  const lineItems = [] as { variant: (typeof variants)[number]; quantity: number }[];
  for (const item of parsed.data.items) {
    const variant = variants.find((v) => v.id === item.id);
    if (!variant) {
      return NextResponse.json({ error: `Variant ${item.id} not found` }, { status: 404 });
    }
    lineItems.push({ variant, quantity: item.quantity });
  }

  if (lineItems.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }

  const subtotal = lineItems.reduce((sum, item) => sum + item.variant.priceCents * item.quantity, 0);
  const totalWeight = lineItems.reduce((sum, item) => {
    const weight = (item.variant.attributes as any)?.weightKg ?? 1;
    return sum + weight * item.quantity;
  }, 0);
  const shipping = computeShipping(totalWeight);
  const amount = subtotal + shipping;

  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({
      clientSecret: "test_secret",
      amount,
      shipping
    });
  }

  const stripe = getStripe();
  const intent = await stripe.paymentIntents.create({
    amount,
    currency: "eur",
    metadata: {
      shipping: shipping.toString(),
      cart: JSON.stringify(
        lineItems.map((item) => ({ id: item.variant.id, quantity: item.quantity }))
      )
    },
    automatic_payment_methods: { enabled: true }
  });

  return NextResponse.json({ clientSecret: intent.client_secret, amount, shipping });
}
