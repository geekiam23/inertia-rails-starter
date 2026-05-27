import { InertiaFormProps } from "@inertiajs/react"

interface FormValues {
  title: string
  description: string
  completed: boolean
}

interface Props {
  form: InertiaFormProps<FormValues>
  onSubmit: (e: React.FormEvent) => void
  submitLabel: string
}

export default function TaskForm({ form, onSubmit, submitLabel }: Props) {
  const { data, setData, errors, processing } = form

  return (
    <form onSubmit={onSubmit} className="space-y-4 bg-white p-6 border border-gray-200 rounded">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
        <input
          type="text"
          value={data.title}
          onChange={(e) => setData("title", e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2"
        />
        {errors.title && <p className="text-sm text-red-600 mt-1">{errors.title}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          value={data.description}
          onChange={(e) => setData("description", e.target.value)}
          rows={4}
          className="w-full border border-gray-300 rounded px-3 py-2"
        />
        {errors.description && (
          <p className="text-sm text-red-600 mt-1">{errors.description}</p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <input
          id="completed"
          type="checkbox"
          checked={data.completed}
          onChange={(e) => setData("completed", e.target.checked)}
        />
        <label htmlFor="completed" className="text-sm">
          Completed
        </label>
      </div>

      <button
        type="submit"
        disabled={processing}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {processing ? "Saving…" : submitLabel}
      </button>
    </form>
  )
}
