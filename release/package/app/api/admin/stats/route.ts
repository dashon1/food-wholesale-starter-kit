import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    // Simple API key check for admin
    const apiKey = request.headers.get('x-api-key')
    if (apiKey !== process.env.ADMIN_API_KEY && apiKey !== 'admin-secret') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const [
      totalRevenue,
      totalSales,
      totalDownloads,
      uniqueBuyers
    ] = await Promise.all([
      prisma.purchase.aggregate({ _sum: { amount: true } }),
      prisma.purchase.count(),
      prisma.purchase.aggregate({ _sum: { downloadCount: true } }),
      prisma.purchase.groupBy({ by: ['email'], _count: true })
    ])

    const recentPurchases = await prisma.purchase.findMany({
      take: 20,
      orderBy: { createdAt: 'desc' },
      include: { product: true }
    })

    return NextResponse.json({
      totalRevenue: totalRevenue._sum.amount || 0,
      totalSales,
      totalDownloads: totalDownloads._sum.downloadCount || 0,
      uniqueBuyers: uniqueBuyers.length,
      recentPurchases: recentPurchases.map(p => ({
        email: p.email,
        product: p.product.name,
        amount: p.amount,
        downloads: p.downloadCount,
        date: p.createdAt
      }))
    })
  } catch (error) {
    console.error('Admin stats error:', error)
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 })
  }
}