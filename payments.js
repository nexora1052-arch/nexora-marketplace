// PAYMENT ARCHITECTURE. No payment is simulated here.
// Real flow: POST /api/checkout (server creates order + initializes a provider transaction,
// using a SECRET key kept server-side) -> redirect buyer to provider's hosted page
// -> provider webhook (signature verified) marks order paid. The browser never stores card data.
export async function startCheckout(order) {
  const endpoint = import.meta.env.VITE_CHECKOUT_ENDPOINT
  if (!endpoint) {
    throw new Error('Payments are not connected yet. Your order is saved as “awaiting payment” and has not been paid.')
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId: order.id }),
  })

  if (!response.ok) {
    throw new Error('The payment service could not start checkout. Your order remains unpaid.')
  }

  let payload
  try {
    payload = await response.json()
  } catch {
    throw new Error('The payment service returned an invalid response. Your order remains unpaid.')
  }

  const destination = payload?.authorizationUrl
  let parsed
  try {
    parsed = new URL(destination)
  } catch {
    throw new Error('The payment service did not provide a valid checkout link. Your order remains unpaid.')
  }

  if (parsed.protocol !== 'https:') {
    throw new Error('The payment checkout link must use HTTPS. Your order remains unpaid.')
  }

  window.location.assign(parsed.toString())
}
