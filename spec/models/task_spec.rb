require "rails_helper"

RSpec.describe Task, type: :model do
  subject(:task) { build(:task) }

  describe "associations" do
    it { is_expected.to belong_to(:user) }
  end

  describe "validations" do
    it { is_expected.to validate_presence_of(:title) }
    it { is_expected.to validate_length_of(:title).is_at_most(120) }
  end

  describe ".recent" do
    it "orders tasks by most recently created first" do
      user = create(:user)
      older = create(:task, user: user, created_at: 2.days.ago)
      newer = create(:task, user: user, created_at: 1.hour.ago)

      expect(Task.recent).to eq([ newer, older ])
    end
  end
end
