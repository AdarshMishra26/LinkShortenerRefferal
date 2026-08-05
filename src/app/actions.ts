'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'

export async function mockLogin(username: string) {
  // Find or create the user
  let user = await prisma.user.findUnique({
    where: { username },
  })

  if (!user) {
    const role = username === 'admin' ? 'ADMIN' : 'CREATOR'
    user = await prisma.user.create({
      data: {
        username,
        role,
        points: 0,
      },
    })
  }

  // Set the cookie
  const cookieStore = await cookies()
  cookieStore.set('userId', user.id, { httpOnly: true, path: '/' })

  if (user.role === 'ADMIN') {
    redirect('/admin')
  } else {
    redirect('/dashboard')
  }
}

export async function logout() {
  const cookieStore = await cookies()
  cookieStore.delete('userId')
  redirect('/')
}

export async function getCurrentUser() {
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value

  if (!userId) return null

  return await prisma.user.findUnique({
    where: { id: userId },
  })
}

export async function createLink(formData: FormData) {
  const targetUrl = formData.get('targetUrl') as string
  const shortCode = formData.get('shortCode') as string

  if (!targetUrl || !shortCode) return

  const user = await getCurrentUser()
  if (!user || user.role !== 'CREATOR') return

  try {
    await prisma.link.create({
      data: {
        targetUrl,
        shortCode,
        creatorId: user.id,
      },
    })
    
    // Revalidate the dashboard page instead of returning an object
    const { revalidatePath } = await import('next/cache')
    revalidatePath('/dashboard')
  } catch (e: any) {
    if (e.code === 'P2002') {
      console.error('Short code already exists')
    } else {
      console.error('Something went wrong')
    }
  }
}

export async function addPoints(creatorId: string, amount: number) {
  const admin = await getCurrentUser()
  if (!admin || admin.role !== 'ADMIN') return { error: 'Unauthorized' }

  await prisma.user.update({
    where: { id: creatorId },
    data: {
      points: {
        increment: amount,
      },
    },
  })
}
