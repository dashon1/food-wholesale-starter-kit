import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { stripe } from '@/lib/stripe'
import crypto from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get('stripe-signature')

    if (!signature) {
      return NextResponse.json({ error: 'No signature' }, { status: 400 })
    }

    let event
    try {
      event = stripe.webhooks.constructEvent(
        body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET!
      )
    } catch (err) {
      console.error('Webhook signature verification failed:', err)
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as any
      const productId = session.metadata?.productId
      const email = session.customer_email || session.customer_details?.email

      if (!productId || !email) {
        console.error('Missing productId or email in session')
        return NextResponse.json({ error: 'Missing data' }, { status: 400 })
      }

      // Generate secure download token
      const downloadToken = crypto.randomBytes(32).toString('hex')
      const tokenExpiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000) // 72 hours

      await prisma.purchase.create({
        data: {
          email,
          amount: session.amount_total,
          currency: session.currency,
          stripePaymentId: session.payment_intent,
          stripeSessionId: session.id,
          downloadToken,
          tokenExpiresAt,
          productId
        }
      })

      console.log(`Purchase created for ${email}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 })
  }
}