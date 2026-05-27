InertiaRails.configure do |config|
  # Opt in to the upcoming v4 behavior: always include `errors: {}` on every
  # response so the client can rely on the key existing.
  config.always_include_errors_hash = true

  # Default layout used to wrap every Inertia page (the ERB layout that holds
  # the <div id="app">).
  config.layout = "application"
end
