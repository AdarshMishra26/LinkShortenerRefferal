import { getCurrentUser, createLink, logout } from '../actions'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'

export default async function Dashboard() {
  const user = await getCurrentUser()

  if (!user || user.role !== 'CREATOR') {
    redirect('/')
  }

  const links = await prisma.link.findMany({
    where: { creatorId: user.id },
    orderBy: { createdAt: 'desc' },
  })

  const totalClicks = links.reduce((sum, link) => sum + link.clicks, 0)
  const totalLinks = links.length

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <header className="border-b border-white/10 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-medium text-white">Creator Dashboard</h1>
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
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h3 className="text-sm font-medium text-slate-400 mb-2">Total Points</h3>
            <p className="text-4xl font-semibold text-blue-400">{user.points}</p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h3 className="text-sm font-medium text-slate-400 mb-2">Total Links</h3>
            <p className="text-4xl font-semibold text-white">{totalLinks}</p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h3 className="text-sm font-medium text-slate-400 mb-2">Total Clicks</h3>
            <p className="text-4xl font-semibold text-purple-400">{totalClicks}</p>
          </div>
        </div>

        {/* Create Link Section */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 md:p-8 mb-12">
          <h2 className="text-xl font-medium text-white mb-6">Create New Link</h2>
          <form action={createLink} className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label htmlFor="targetUrl" className="sr-only">Target URL</label>
              <input
                type="url"
                name="targetUrl"
                id="targetUrl"
                placeholder="Target URL (e.g. https://example.com)"
                required
                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex-1">
              <label htmlFor="shortCode" className="sr-only">Short Code</label>
              <div className="flex">
                <span className="inline-flex items-center px-4 rounded-l-xl border border-r-0 border-slate-700 bg-slate-800 text-slate-400 text-sm">
                  /
                </span>
                <input
                  type="text"
                  name="shortCode"
                  id="shortCode"
                  placeholder="custom-alias"
                  required
                  pattern="[a-zA-Z0-9-]+"
                  title="Only alphanumeric characters and hyphens allowed"
                  className="w-full bg-slate-900/50 border border-slate-700 rounded-r-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-8 py-3 rounded-xl transition-colors whitespace-nowrap">
              Create Link
            </button>
          </form>
        </div>

        {/* Links List */}
        <div>
          <h2 className="text-xl font-medium text-white mb-6">Your Links</h2>
          {links.length === 0 ? (
            <div className="text-center py-12 text-slate-500 bg-white/5 border border-white/10 rounded-2xl">
              You haven't created any links yet.
            </div>
          ) : (
            <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-slate-900/30">
                    <th className="px-6 py-4 text-sm font-medium text-slate-400">Short Code</th>
                    <th className="px-6 py-4 text-sm font-medium text-slate-400">Target URL</th>
                    <th className="px-6 py-4 text-sm font-medium text-slate-400 text-right">Clicks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {links.map((link) => (
                    <tr key={link.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-6 py-4">
                        <Link href={`/${link.shortCode}`} target="_blank" className="text-blue-400 hover:text-blue-300 font-medium">
                          /{link.shortCode}
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-slate-300 truncate max-w-[200px] md:max-w-md block">
                          {link.targetUrl}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right text-white font-medium">
                        {link.clicks}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
