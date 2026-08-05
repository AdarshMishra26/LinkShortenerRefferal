import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ shortCode: string }> }
) {
  const { shortCode } = await params

  try {
    const link = await prisma.link.update({
      where: { shortCode },
      data: {
        clicks: { increment: 1 },
      },
    })

    if (link && link.targetUrl) {
      return NextResponse.redirect(new URL(link.targetUrl))
    }
  } catch (error) {
    // If the link does not exist, Prisma will throw a P2025 error on update.
    console.error(`Link not found or error updating clicks for shortCode: ${shortCode}`)
  }

  // Fallback if link not found or error occurs
  return NextResponse.redirect(new URL('/', request.url))
}
