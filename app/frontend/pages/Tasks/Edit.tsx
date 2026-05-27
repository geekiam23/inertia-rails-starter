import { useForm } from "@inertiajs/react"
import AppLayout from "@/layouts/AppLayout"
import TaskForm from "@/components/TaskForm"

interface Props {
  task: {
    id: number
    title: string
    description: string | null
    completed: boolean
  }
}

export default function TasksEdit({ task }: Props) {
  const form = useForm({
    title: task.title,
    description: task.description ?? "",
    completed: task.completed,
  })

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    form.patch(`/tasks/${task.id}`)
  }

  return (
    <AppLayout>
      <h1 className="text-2xl font-semibold mb-6">Edit task</h1>
      <TaskForm form={form} onSubmit={submit} submitLabel="Save changes" />
    </AppLayout>
  )
}
