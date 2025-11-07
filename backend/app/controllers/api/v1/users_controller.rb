module Api
  module V1
    class UsersController < ApplicationController
      def index
        render json: { users: ["Hakan", "Mehmet", "Ayşe"] }
      end

      def create
        render json: { message: "User created successfully" }, status: :created
      end
    end
  end
end


