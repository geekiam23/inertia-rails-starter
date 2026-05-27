import { useForm } from "@inertiajs/react"
import AppLayout from "@/layouts/AppLayout"
import TaskForm from "@/components/TaskForm"

interface Props {
  task: { title: string; description: string | null; completed: boolean }
}

export default function TasksNew({ task }: Props) {
  // useForm is Inertia's form helper — it tracks values, validation
  // errors (auto-populated from Rails), processing state, etc.
  const form = useForm({
    title: task.title ?? "",
    description: task.description ?? "",
    completed: task.completed ?? false,
  })

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    form.post("/tasks")
  }

  return (
    <AppLayout>
      <h1 className="text-2xl font-semibold mb-6">New task</h1>
      <TaskForm form={form} onSubmit={submit} submitLabel="Create task" />
    </AppLayout>
  )
}
