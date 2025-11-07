require 'rails_helper'

RSpec.describe "Api::V1::Users", type: :request do
  describe "GET /api/v1/users" do
    it "returns http success" do
      get "/api/v1/users"
      expect(response).to have_http_status(:success)
      expect(JSON.parse(response.body)).to include("users")
    end
  end

  describe "POST /api/v1/users" do
    it "creates a new user" do
      post "/api/v1/users", params: {}
      expect(response).to have_http_status(:created)
    end
  end
end

