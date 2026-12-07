import { NextResponse } from "next/server";

/**
 * Payment-provider webhook placeholder.
 *
 * When Stripe (or another provider) is integrated, this handler must:
 *  1. Verify the provider signature (e.g. stripe.webhooks.constructEvent with STRIPE_WEBHOOK_SECRET).
 *  2. Look up the order by the payment intent metadata.
 *  3. Set paymentStatus = "paid" ONLY from this verified event.
 * Orders are never marked as paid from the client.
 */
export async function POST() {
  return NextResponse.json({ error: "Los pagos integrados todavía no están activados." }, { status: 501 });
}
