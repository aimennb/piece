import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { sendOrderConfirmationEmail } from "@/lib/email";
import { formatPrice } from "@/lib/price";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const stripeSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripeSecret) {
    return NextResponse.json({ error: "Webhook secret missing" }, { status: 500 });
  }

  const payload = await request.arrayBuffer();
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Signature missing" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(Buffer.from(payload), signature, stripeSecret);
  } catch (error) {
    console.error("Invalid webhook signature", error);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "payment_intent.succeeded") {
    const intent = event.data.object as Stripe.PaymentIntent;
    const amount = intent.amount_received;
    const cart = intent.metadata?.cart ? JSON.parse(intent.metadata.cart) : [];

    const order = await prisma.order.create({
      data: {
        email: intent.receipt_email ?? intent.customer_email ?? "unknown@example.com",
        status: "PAID",
        totalCents: amount,
        stripePi: intent.id,
        currency: intent.currency.toUpperCase(),
        shipping: intent.metadata?.shipping
          ? { amountCents: Number(intent.metadata.shipping) }
          : undefined,
        items: {
          create: await Promise.all(
            cart.map(async (line: any) => {
              const variant = await prisma.variant.findUnique({ where: { id: line.id } });
              if (!variant) throw new Error("Variant missing");
              await prisma.variant.update({
                where: { id: variant.id },
                data: { stock: { decrement: line.quantity } }
              });
              return {
                variantId: variant.id,
                qty: line.quantity,
                priceCents: variant.priceCents
              };
            })
          )
        }
      }
    });

    try {
      await sendOrderConfirmationEmail({
        to: order.email,
        orderId: order.id,
        total: formatPrice(order.totalCents),
        items: await Promise.all(
          order.items.map(async (item) => {
            const variant = await prisma.variant.findUnique({
              where: { id: item.variantId },
              include: { product: true }
            });
            return {
              name: variant?.product.name ?? item.variantId,
              quantity: item.qty,
              price: formatPrice(item.priceCents * item.qty)
            };
          })
        )
      });
    } catch (error) {
      console.warn("Failed to send confirmation email", error);
    }
  }

  return NextResponse.json({ received: true });
}
