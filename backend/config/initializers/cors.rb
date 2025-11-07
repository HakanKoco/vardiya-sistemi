# Be sure to restart your server when you modify this file.

# Avoid CORS issues when API is called from the frontend app.
# Handle Cross-Origin Resource Sharing (CORS) in order to accept cross-origin Ajax requests.

# Read more: https://github.com/cyu/rack-cors

# Rails.application.config.middleware.insert_before 0, Rack::Cors do
#   allow do
#     origins "example.com"
#
#     resource "*",
#       headers: :any,
#       methods: [:get, :post, :put, :patch, :delete, :options, :head]
#   end
# end
Rails.application.config.middleware.insert_before 0, Rack::Cors do
  allow do
    # 3001 numaralı porta İZİN VER
    origins 'http://localhost:3001'
    
    resource '/api/v1/*', # DİKKAT: Sadece API rotalarınızı hedefleyin
      headers: :any,
      methods: [:get, :post, :put, :patch, :delete, :options, :head],
      # Başarılı POST işlemlerinin tarayıcı tarafından görülmesi için gerekli olabilir
      expose: ['access-token', 'expiry', 'token-type', 'uid', 'client'] 
  end
end