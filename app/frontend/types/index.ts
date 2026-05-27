// Shared types provided by the Rails backend via Inertia shared props.

export interface User {
  id: number
  email: string
}

// Whatever `inertia_share` passes down ends up on every page's props.
// Extend this as you add more shared data (e.g. flash, current_user).
export interface SharedProps {
  current_user: User | null
  flash: {
    notice?: string
    alert?: string
  }
}

export interface Task {
  id: number
  title: string
  description: string | null
  completed: boolean
  created_at: string
}

// Rails error objects look like { field: ["can't be blank", ...] }
export type Errors = Record<string, string[]>
