import "./application.css"
import { createInertiaApp } from "@inertiajs/react"
import { createRoot } from "react-dom/client"
import React from "react"

createInertiaApp({
  // The Rails controller renders `MyController#index` as Inertia page "MyPage".
  // resolve() turns that string into the actual React component to mount.
  resolve: (name) => {
    const pages = import.meta.glob<{ default: React.ComponentType }>(
      "../pages/**/*.tsx",
      { eager: true }
    )
    const page = pages[`../pages/${name}.tsx`]
    if (!page) throw new Error(`Inertia page not found: ${name}`)
    return page.default
  },
  setup({ el, App, props }) {
    createRoot(el).render(<App {...props} />)
  },
  progress: { color: "#4B5563" },
})
