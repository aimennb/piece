import { Resend } from "resend";

export function getResend() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY not configured");
  }
  return new Resend(apiKey);
}

export async function sendOrderConfirmationEmail(params: {
  to: string;
  orderId: string;
  items: Array<{ name: string; quantity: number; price: string }>;
  total: string;
}) {
  const resend = getResend();

  const html = `
    <h1>Confirmation de commande ${params.orderId}</h1>
    <p>Merci pour votre commande.</p>
    <table style="width:100%;border-collapse:collapse">
      <thead>
        <tr>
          <th style="border:1px solid #ddd;padding:8px;text-align:left">Produit</th>
          <th style="border:1px solid #ddd;padding:8px;text-align:right">Quantité</th>
          <th style="border:1px solid #ddd;padding:8px;text-align:right">Prix</th>
        </tr>
      </thead>
      <tbody>
        ${params.items
          .map(
            (item) => `
              <tr>
                <td style="border:1px solid #ddd;padding:8px">${item.name}</td>
                <td style="border:1px solid #ddd;padding:8px;text-align:right">${item.quantity}</td>
                <td style="border:1px solid #ddd;padding:8px;text-align:right">${item.price}</td>
              </tr>
            `
          )
          .join("")}
      </tbody>
    </table>
    <p>Total TTC : <strong>${params.total}</strong></p>
  `;

  await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL ?? "support@example.com",
    to: params.to,
    subject: `Confirmation de commande ${params.orderId}`,
    html
  });
}
