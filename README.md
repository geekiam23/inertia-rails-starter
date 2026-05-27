# Inertia Rails Starter

A small Tasks app built to learn the **Rails + Inertia.js + React (TypeScript)** stack
the way a thoughtbot-style team would set it up.

The point of this repo is not the feature (a tasks list) — it's the **plumbing**:
how a Rails controller hands off to a React page, how forms round-trip without
JSON endpoints, how validation errors get rendered, how auth fits in.

---

## Quick start

```bash
# 1. Make sure Postgres is running
brew services start postgresql@14

# 2. Install deps (one time)
bundle install
npm install

# 3. Set up the database
bin/rails db:create db:migrate

# 4. Run the app + Vite dev server together
bin/dev
```

Visit http://localhost:3000. Sign up at `/users/sign_up`, then start adding tasks.

Run tests with:

```bash
bundle exec rspec
```

---

## The Inertia mental model (read this first)

Inertia.js sits between Rails and React and lets you build a **single-page app
without building an API**. The mental shift from a traditional Rails app:

| Traditional Rails             | Inertia + Rails                           |
| ----------------------------- | ----------------------------------------- |
| Controller renders ERB        | Controller renders an **Inertia page** (a React component name + props) |
| Form posts → server redirect  | Same. Inertia follows the redirect via XHR and swaps the next page in client-side |
| Validation errors render ERB  | Same — but errors land on the next page's `props.errors` |
| Hyperlinks reload the page    | `<Link href="/...">` does a partial XHR swap, no full reload |

You do **not** write a JSON API. You do **not** write `fetch()` calls. The
controllers look like normal Rails controllers; the difference is
`render inertia: "Page/Name", props: {...}` instead of `render :index`.

### The first-request handoff (the "empty div")

When you load any page fresh:

1. Rails renders `app/views/layouts/application.html.erb` once. Inertia injects
   a single `<div id="app" data-page='{...JSON...}'>` into the body. That JSON
   contains the page component name + initial props.
2. The browser loads `app/frontend/entrypoints/application.tsx`. That entrypoint
   calls `createInertiaApp({ resolve, setup })`, which:
   - Reads `data-page` off the div.
   - Resolves the page name (e.g. `"Tasks/Index"`) to the matching React
     component (`app/frontend/pages/Tasks/Index.tsx`) via Vite's
     `import.meta.glob`.
   - Mounts React into the div.
3. From now on, every `<Link>` click or `router.post(...)` call is an XHR. The
   server responds with **JSON** (the next page name + props). Inertia swaps
   the React tree in place. No full reload, but no API either.

That `<div id="app">` looks empty in View Source. It isn't — the big
`data-page` attribute is the entire initial state.

---

## File tour (where to look for what)

```
app/
├── controllers/
│   ├── application_controller.rb   ← inertia_share: data on every page
│   └── tasks_controller.rb         ← skinny CRUD, renders Inertia pages
├── models/
│   ├── user.rb                     ← Devise + has_many :tasks
│   └── task.rb                     ← validations + .recent scope
├── views/layouts/
│   └── application.html.erb        ← the only ERB layout; renders <div id="app">
└── frontend/                       ← all React lives here (Vite source root)
    ├── entrypoints/application.tsx ← Inertia bootstrap
    ├── pages/Tasks/                ← matches controller's render strings
    │   ├── Index.tsx
    │   ├── New.tsx
    │   └── Edit.tsx
    ├── layouts/AppLayout.tsx       ← shared chrome (nav, flash)
    ├── components/TaskForm.tsx     ← form reused by New + Edit
    └── types/index.ts              ← TS interfaces for shared props

config/
├── routes.rb                       ← devise_for + resources :tasks
└── initializers/inertia_rails.rb   ← config.always_include_errors_hash + layout

spec/
├── factories/                      ← FactoryBot definitions
├── models/                         ← shoulda-matchers validations + associations
└── requests/tasks_spec.rb          ← exercises full Inertia request/response
```

---

## Walk through one request end-to-end

Let's trace what happens when the user clicks the **"Create task"** button.

### 1. The form (`app/frontend/pages/Tasks/New.tsx`)

```tsx
const form = useForm({ title: "", description: "", completed: false })

const submit = (e) => {
  e.preventDefault()
  form.post("/tasks")     // ← Inertia XHR, not fetch()
}
```

`useForm` is Inertia's form helper. It tracks `data`, `errors`, and `processing`
state. When you call `form.post()`, Inertia sends an XHR with header
`X-Inertia: true`.

### 2. The route (`config/routes.rb`)

```ruby
resources :tasks
```

Standard Rails. Inertia doesn't change routing.

### 3. The controller (`app/controllers/tasks_controller.rb`)

```ruby
def create
  task = current_user.tasks.build(task_params)
  if task.save
    redirect_to tasks_path, notice: "Task created."
  else
    redirect_to new_task_path, inertia: { errors: task.errors }
  end
end
```

Looks exactly like any Rails controller. The one Inertia-specific bit is
`inertia: { errors: task.errors }` on the failure redirect — that hands the
validation errors to the next page render as props.

### 4. Inertia's middleware

`inertia_rails` is mounted in middleware. When it sees the `X-Inertia` header:

- On a **render** call: returns JSON `{ component, props, url, version }`
  instead of HTML.
- On a **redirect**: returns a `409 Conflict` with an `X-Inertia-Location`
  header, which tells the Inertia JS client to follow the redirect via another
  Inertia XHR.

### 5. The next page

Inertia's client receives `{ component: "Tasks/Index", props: { tasks: [...] } }`,
looks up `Tasks/Index` from the `pages` glob, and swaps the React tree.
`AppLayout` notices `flash.notice = "Task created."` from `inertia_share` and
flashes the green banner.

No `fetch`, no JSON API, no client-side router config. The whole loop is
controller → redirect → next render.

---

## What's shared on every page

`ApplicationController`:

```ruby
inertia_share do
  {
    current_user: current_user&.then { |u| { id: u.id, email: u.email } },
    flash: { notice: flash.notice, alert: flash.alert }
  }
end
```

Every page can read `current_user` and `flash` via `usePage<SharedProps>()`.
`SharedProps` is defined in `app/frontend/types/index.ts`.

---

## TypeScript notes

A couple of patterns used in `app/frontend/types/index.ts` worth knowing:

```ts
export type Errors = Record<string, string[]>
```

`Record<K, V>` is a TS **utility type** equivalent to `{ [key: K]: V }`. It
describes an object where every key is of type `K` and every value is of type
`V`. So `Record<string, string[]>` means "an object whose keys are strings and
whose values are arrays of strings" — perfect for Rails validation errors,
which look like `{ "title": ["can't be blank"], "email": ["is invalid"] }`.

You'll also see:

```ts
interface SharedProps {
  flash: { notice?: string; alert?: string }
}
```

The `?` makes a field optional — it might be undefined. We check
`flash?.notice` in `AppLayout` because flash could be missing entirely on the
first render.

---

## Testing patterns

The test suite uses thoughtbot's standard stack:

- **RSpec** + **FactoryBot** + **Faker** for setup
- **shoulda-matchers** for model validations/associations
  (`it { is_expected.to validate_presence_of(:title) }`)
- **Request specs** (not controller specs) for HTTP-level behavior
- **`inertia_rails/rspec`** matchers for Inertia-specific assertions:

```ruby
expect(inertia).to render_component("Tasks/Index")
expect(inertia.props[:tasks].first[:title]).to eq("Mine")
expect(inertia.props[:errors]).to have_key("title")
```

These don't render React — they let you assert that the controller returned
the right Inertia payload, which is what actually matters server-side.

---

## Things to try next (to confirm your understanding)

Pick one and try implementing it without looking at the existing code first.
Each one exercises a different part of the Inertia flow:

1. **Add a `due_date` field to tasks.** Migration, model validation, form
   field, show it on the index, write a spec. Touches every layer.

2. **Make the index filterable by completed/incomplete.** Add a query param
   (`/tasks?filter=open`), have the controller scope the query, add filter
   tabs to `Tasks/Index.tsx`. Use `<Link href="/tasks?filter=open">` — Inertia
   will swap the page automatically.

3. **Add a "shared" tasks count to the nav.** Share
   `current_user.tasks.count` from `ApplicationController#inertia_share` so it
   appears in `AppLayout` without each controller having to provide it.

4. **Replace `confirm()` with a real modal in `Tasks/Index.tsx`.** Pure React
   work; no Rails change. Good for shaking the rust off React state.

5. **Write a system spec** (Capybara) for the full sign-in → create-a-task
   happy path. Inertia pages don't render React server-side, so you'll need
   to think about what you can actually assert.

---

## Useful references

- Inertia.js docs: https://inertiajs.com
- inertia_rails gem: https://github.com/inertiajs/inertia-rails
- vite_ruby: https://vite-ruby.netlify.app
- thoughtbot Rails style guide: https://github.com/thoughtbot/guides
