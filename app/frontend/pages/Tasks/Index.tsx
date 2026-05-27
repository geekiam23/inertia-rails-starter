import { Link, router } from "@inertiajs/react"
import AppLayout from "@/layouts/AppLayout"
import { Task } from "@/types"

interface Props {
  tasks: Task[]
}

export default function TasksIndex({ tasks }: Props) {
  // router.patch / .delete trigger an Inertia request. The Rails controller
  // responds with a redirect that Inertia follows — no JSON, no fetch().
  const toggleCompleted = (task: Task) => {
    router.patch(`/tasks/${task.id}`, { task: { completed: !task.completed } })
  }

  const deleteTask = (task: Task) => {
    if (confirm(`Delete "${task.title}"?`)) {
      router.delete(`/tasks/${task.id}`)
    }
  }

  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Your tasks</h1>
        <Link
          href="/tasks/new"
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          New task
        </Link>
      </div>

      {tasks.length === 0 ? (
        <p className="text-gray-500">No tasks yet. Create one to get started.</p>
      ) : (
        <ul className="divide-y divide-gray-200 bg-white border border-gray-200 rounded">
          {tasks.map((task) => (
            <li key={task.id} className="flex items-center gap-3 p-3">
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => toggleCompleted(task)}
                className="h-4 w-4"
              />
              <div className="flex-1">
                <p
                  className={
                    task.completed ? "line-through text-gray-400" : "text-gray-900"
                  }
                >
                  {task.title}
                </p>
                {task.description && (
                  <p className="text-sm text-gray-500">{task.description}</p>
                )}
              </div>
              <Link
                href={`/tasks/${task.id}/edit`}
                className="text-sm text-blue-600 hover:underline"
              >
                Edit
              </Link>
              <button
                onClick={() => deleteTask(task)}
                className="text-sm text-red-600 hover:underline"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </AppLayout>
  )
}
