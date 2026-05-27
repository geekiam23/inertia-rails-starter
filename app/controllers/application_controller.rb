class ApplicationController < ActionController::Base
  allow_browser versions: :modern

  before_action :authenticate_user!

  # Everything passed to inertia_share is available on every Inertia page as props.
  # This is the equivalent of "globals" / "context" in other frameworks.
  inertia_share do
    {
      current_user: current_user&.then { |u| { id: u.id, email: u.email } },
      flash: {
        notice: flash.notice,
        alert: flash.alert
      }
    }
  end
end
