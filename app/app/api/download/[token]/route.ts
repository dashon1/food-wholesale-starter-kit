import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import fs from 'fs'
import path from 'path'

export async function GET(
  request: NextRequest,
  { params }: { params: { token: string } }
) {
  try {
    const token = params.token

    const purchase = await prisma.purchase.findUnique({
      where: { downloadToken: token },
      include: { product: true }
    })

    if (!purchase) {
      return NextResponse.json({ error: 'Invalid download token' }, { status: 404 })
    }

    // Check expiry
    if (new Date() > purchase.tokenExpiresAt) {
      return NextResponse.json({ error: 'Download link has expired' }, { status: 410 })
    }

    // Check download count
    if (purchase.downloadCount >= purchase.maxDownloads) {
      return NextResponse.json({ error: 'Download limit reached' }, { status: 410 })
    }

    // Increment download count
    await prisma.purchase.update({
      where: { id: purchase.id },
      data: { downloadCount: purchase.downloadCount + 1 }
    })

    // Serve the PDF
    const pdfPath = path.join(process.cwd(), 'public', purchase.product.pdfPath)

    if (!fs.existsSync(pdfPath)) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 })
    }

    const fileBuffer = fs.readFileSync(pdfPath)
    const fileName = path.basename(pdfPath)

    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${fileName}"`,
        'Content-Length': fileBuffer.length.toString()
      }
    })
  } catch (error) {
    console.error('Download error:', error)
    return NextResponse.json({ error: 'Download failed' }, { status: 500 })
  }
}