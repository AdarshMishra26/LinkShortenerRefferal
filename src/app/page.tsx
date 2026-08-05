import { mockLogin } from './actions'

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/20 blur-[100px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/20 blur-[100px] rounded-full pointer-events-none" />

      <main className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl relative z-10 transition-all">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-semibold text-white mb-2">Welcome Back</h1>
          <p className="text-slate-400 text-sm">Sign in to manage your personalized links.</p>
        </div>

        <form action={async (formData) => {
          'use server'
          const username = formData.get('username') as string
          await mockLogin(username)
        }} className="flex flex-col gap-5">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-slate-300 mb-2">
              Username
            </label>
            <input
              type="text"
              id="username"
              name="username"
              placeholder="e.g. admin or creator_alice"
              required
              className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-xl transition-colors mt-2"
          >
            Sign In
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-white/10 text-center">
          <p className="text-xs text-slate-500 mb-3">Quick Login (Demo)</p>
          <div className="flex justify-center gap-3">
            <form action={async () => { 'use server'; await mockLogin('admin') }}>
              <button className="text-xs px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-md text-slate-300 transition-colors">Admin</button>
            </form>
            <form action={async () => { 'use server'; await mockLogin('creator_alice') }}>
              <button className="text-xs px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-md text-slate-300 transition-colors">Creator Alice</button>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}
