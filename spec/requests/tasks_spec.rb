require "rails_helper"

RSpec.describe "Tasks", type: :request do
  let(:user) { create(:user) }

  before { sign_in user }

  describe "GET /tasks" do
    it "renders the Tasks/Index Inertia page with the user's tasks" do
      mine = create(:task, user: user, title: "Mine")
      _theirs = create(:task, title: "Not mine")

      get tasks_path

      aggregate_failures do
        expect(response).to have_http_status(:ok)
        expect(inertia).to render_component("Tasks/Index")

        titles = inertia.props[:tasks].map { |t| t[:title] }
        expect(titles).to contain_exactly("Mine")
      end
    end
  end

  describe "GET /tasks/new" do
    it "renders the Tasks/New Inertia page" do
      get new_task_path

      expect(inertia).to render_component("Tasks/New")
    end
  end

  describe "POST /tasks" do
    context "with valid params" do
      it "creates a task scoped to the current user and redirects to the index" do
        expect {
          post tasks_path, params: { task: { title: "Write tests" } }
        }.to change(user.tasks, :count).by(1)

        aggregate_failures do
          expect(response).to redirect_to(tasks_path)
          expect(flash[:notice]).to eq("Task created.")
        end
      end
    end

    context "with invalid params" do
      it "redirects back to /tasks/new and exposes errors to the next Inertia render" do
        post tasks_path, params: { task: { title: "" } }

        aggregate_failures do
          expect(response).to redirect_to(new_task_path)
          follow_redirect!
          # Inertia stuffs validation errors into props.errors when the
          # controller passes `inertia: { errors: ... }` to redirect_to.
          expect(inertia.props[:errors]).to have_key("title")
        end
      end
    end
  end

  describe "PATCH /tasks/:id" do
    it "toggles completed and redirects" do
      task = create(:task, user: user, completed: false)

      patch task_path(task), params: { task: { completed: true } }

      aggregate_failures do
        expect(task.reload.completed).to be true
        expect(response).to redirect_to(tasks_path)
      end
    end

    it "does not let a user update someone else's task" do
      other_task = create(:task, title: "Hands off")

      # current_user.tasks.find(...) raises RecordNotFound, which Rails
      # converts to a 404 in request specs (not a raised exception).
      patch task_path(other_task), params: { task: { title: "Hacked" } }

      aggregate_failures do
        expect(response).to have_http_status(:not_found)
        expect(other_task.reload.title).to eq("Hands off")
      end
    end
  end

  describe "DELETE /tasks/:id" do
    it "destroys the task" do
      task = create(:task, user: user)

      expect { delete task_path(task) }.to change(Task, :count).by(-1)
      expect(response).to redirect_to(tasks_path)
    end
  end

  describe "when signed out" do
    before { sign_out user }

    it "redirects to sign in" do
      get tasks_path
      expect(response).to redirect_to(new_user_session_path)
    end
  end
end
