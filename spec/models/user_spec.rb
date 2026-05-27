require "rails_helper"

RSpec.describe User, type: :model do
  subject(:user) { build(:user) }

  describe "associations" do
    it { is_expected.to have_many(:tasks).dependent(:destroy) }
  end

  describe "Devise validations" do
    it { is_expected.to validate_presence_of(:email) }
  end
end
