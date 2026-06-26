import { SignIn } from '@clerk/nextjs'

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0d0f14]">
      <div className="flex flex-col items-center gap-6">
        <div className="text-center">
          <h1 className="font-[family-name:var(--font-head)] text-3xl font-black text-[#f0a500]">
            YK REALTY
          </h1>
          <p className="text-[#6b7280] text-sm font-[family-name:var(--font-mono)] mt-1">
            CLIENT COMMAND CENTER
          </p>
        </div>
        <SignIn />
      </div>
    </div>
  )
}
