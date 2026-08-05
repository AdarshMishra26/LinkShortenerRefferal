import { getCurrentUser, logout, addPoints } from '../actions'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export default async function AdminDashboard() {
  const user = await getCurrentUser()

  if (!user || user.role !== 'ADMIN') {
    redirect('/')
  }

  // Fetch all creators and their links to calculate stats
  const creators = await prisma.user.findMany({
    where: { role: 'CREATOR' },
    include: {
      links: true,
    },
    orderBy: { username: 'asc' },
  })

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <header className="border-b border-white/10 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-medium text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]"></span>
            Admin Dashboard
          </h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-400">@{user.username}</span>
            <form action={logout}>
              <button className="text-sm px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors">
                Logout
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-medium text-white">Creator Statistics</h2>
          <p className="text-sm text-slate-400">Total Creators: {creators.length}</p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-slate-900/30">
                <th className="px-6 py-4 text-sm font-medium text-slate-400">Creator</th>
                <th className="px-6 py-4 text-sm font-medium text-slate-400 text-center">Links</th>
                <th className="px-6 py-4 text-sm font-medium text-slate-400 text-center">Total Clicks</th>
                <th className="px-6 py-4 text-sm font-medium text-slate-400 text-center">Points</th>
                <th className="px-6 py-4 text-sm font-medium text-slate-400 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {creators.map((creator) => {
                const totalLinks = creator.links.length
                const totalClicks = creator.links.reduce((sum, link) => sum + link.clicks, 0)

                return (
                  <tr key={creator.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-white">@{creator.username}</div>
                      <div className="text-xs text-slate-500">ID: {creator.id}</div>
                    </td>
                    <td className="px-6 py-4 text-center text-slate-300">
                      {totalLinks}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center justify-center min-w-[2.5rem] px-2 py-1 bg-purple-500/10 text-purple-400 rounded-md text-sm font-medium">
                        {totalClicks}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center justify-center min-w-[2.5rem] px-2 py-1 bg-blue-500/10 text-blue-400 rounded-md text-sm font-medium">
                        {creator.points}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <form action={async () => {
                        'use server'
                        await addPoints(creator.id, 50)
                        revalidatePath('/admin')
                      }}>
                        <button type="submit" className="text-xs px-3 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors border border-white/5">
                          +50 Points
                        </button>
                      </form>
                    </td>
                  </tr>
                )
              })}
              {creators.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                    No creators found in the system.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}
