import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { stripe } from '@/lib/stripe'

export async function POST(request: NextRequest) {
  try {
    const { sessionId } = await request.json()

    if (!sessionId) {
      return NextResponse.json({ error: 'No session ID provided' }, { status: 400 })
    }

    // Try to find existing purchase
    let purchase = await prisma.purchase.findFirst({
      where: { stripeSessionId: sessionId },
      include: { product: true }
    })

    // If not found via webhook, try to verify with Stripe
    if (!purchase) {
      try {
        const session = await stripe.checkout.sessions.retrieve(sessionId)

        if (session.payment_status === 'paid') {
          const productId = session.metadata?.productId
          const email = session.customer_email || session.customer_details?.email

          if (productId && email) {
            // Check if we need to create a purchase record
            const existingPurchase = await prisma.purchase.findFirst({
              where: { stripeSessionId: sessionId }
            })

            if (!existingPurchase) {
              const downloadToken = crypto.randomBytes(32).toString('hex')
              const tokenExpiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000)

              purchase = await prisma.purchase.create({
                data: {
                  email,
                  amount: session.amount_total || 0,
                  currency: session.currency || 'usd',
                  stripePaymentId: session.payment_intent as string || '',
                  stripeSessionId: sessionId,
                  downloadToken,
                  tokenExpiresAt,
                  productId
                },
                include: { product: true }
              })
            }
          }
        }
      } catch (stripeError) {
        console.error('Stripe verification error:', stripeError)
      }
    }

    if (!purchase) {
      return NextResponse.json({ error: 'Purchase not found' }, { status: 404 })
    }

    return NextResponse.json({
      email: purchase.email,
      product: purchase.product.name,
      downloadUrl: `/api/download/${purchase.downloadToken}`,
      expiresAt: purchase.tokenExpiresAt
    })
  } catch (error) {
    console.error('Verify error:', error)
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 })
  }
}