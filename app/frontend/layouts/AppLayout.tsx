import { Link, usePage } from "@inertiajs/react"
import { ReactNode } from "react"
import { SharedProps } from "@/types"

interface Props {
  children: ReactNode
}

export default function AppLayout({ children }: Props) {
  // usePage() reads the props Rails sent for the current page.
  // The generic type tells TS what's in there — including the shared
  // current_user/flash from ApplicationController's inertia_share.
  const { props } = usePage<SharedProps>()
  const { current_user, flash } = props

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="font-semibold text-gray-900">
            Inertia Rails Starter
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            {current_user ? (
              <>
                <span className="text-gray-600">{current_user.email}</span>
                <Link
                  href="/users/sign_out"
                  method="delete"
                  as="button"
                  className="text-red-600 hover:underline"
                >
                  Sign out
                </Link>
              </>
            ) : (
              <Link href="/users/sign_in" className="text-blue-600 hover:underline">
                Sign in
              </Link>
            )}
          </nav>
        </div>
      </header>

      {flash?.notice && (
        <div className="bg-green-50 text-green-800 border-b border-green-200">
          <div className="max-w-3xl mx-auto px-4 py-2 text-sm">{flash.notice}</div>
        </div>
      )}
      {flash?.alert && (
        <div className="bg-red-50 text-red-800 border-b border-red-200">
          <div className="max-w-3xl mx-auto px-4 py-2 text-sm">{flash.alert}</div>
        </div>
      )}

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8">{children}</main>
    </div>
  )
}
