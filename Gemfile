source "https://rubygems.org"

gem "rails", "~> 8.1.2", ">= 8.1.2.1"
gem "propshaft"
gem "pg", "~> 1.1"
gem "puma", ">= 5.0"
# Tailwind is bundled via Vite (@tailwindcss/vite); no Rails-side Tailwind needed.

# Auth
gem "devise"

# Inertia.js server adapter — renders React pages instead of ERB
gem "inertia_rails"

# Vite bundles JS/CSS/TS and serves React to Inertia
gem "vite_rails"

gem "tzinfo-data", platforms: %i[ windows jruby ]

gem "solid_cache"
gem "solid_queue"
gem "solid_cable"

gem "bootsnap", require: false
gem "kamal", require: false
gem "thruster", require: false
gem "image_processing", "~> 1.2"

group :development, :test do
  gem "debug", platforms: %i[ mri windows ], require: "debug/prelude"
  gem "bundler-audit", require: false
  gem "brakeman", require: false

  # Thoughtbot-style testing stack
  gem "rspec-rails"
  gem "factory_bot_rails"
  gem "faker"

  # Linting (thoughtbot maintains the standard rubocop config)
  gem "standard"
  gem "rubocop-rails-omakase", require: false

  gem "dotenv-rails"
end

group :test do
  gem "shoulda-matchers"
end

group :development do
  gem "web-console"
end
