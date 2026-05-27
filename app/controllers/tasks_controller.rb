class TasksController < ApplicationController
  before_action :set_task, only: %i[edit update destroy]

  # GET /tasks
  def index
    # render inertia: "Page/Name", props: { ... }
    # The string maps to app/frontend/pages/Tasks/Index.tsx
    render inertia: "Tasks/Index", props: {
      tasks: current_user.tasks.recent.as_json(only: %i[id title description completed created_at])
    }
  end

  # GET /tasks/new
  def new
    render inertia: "Tasks/New", props: {
      task: Task.new.as_json(only: %i[title description completed])
    }
  end

  # POST /tasks
  def create
    task = current_user.tasks.build(task_params)

    if task.save
      redirect_to tasks_path, notice: "Task created."
    else
      # On validation failure, redirect back to the form. Inertia automatically
      # exposes `errors` as a prop on the next page render.
      redirect_to new_task_path, inertia: { errors: task.errors }
    end
  end

  # GET /tasks/:id/edit
  def edit
    render inertia: "Tasks/Edit", props: {
      task: @task.as_json(only: %i[id title description completed])
    }
  end

  # PATCH /tasks/:id
  def update
    if @task.update(task_params)
      redirect_to tasks_path, notice: "Task updated."
    else
      redirect_to edit_task_path(@task), inertia: { errors: @task.errors }
    end
  end

  # DELETE /tasks/:id
  def destroy
    @task.destroy
    redirect_to tasks_path, notice: "Task deleted."
  end

  private

  def set_task
    @task = current_user.tasks.find(params[:id])
  end

  def task_params
    params.require(:task).permit(:title, :description, :completed)
  end
end
