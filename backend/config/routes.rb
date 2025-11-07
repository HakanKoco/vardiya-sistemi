Rails.application.routes.draw do
  namespace :api do
    namespace :v1 do
      # Test Temizleme Rotası: Tüm vardiyaları siler
      delete 'shifts/cleanup', to: 'shifts#cleanup' # YENİ TEMİZLEME ROTASI
      
      resources :users, only: [:index, :create]
      
      # Shifts (Vardiyalar) kaynağı
      resources :shifts, only: [:index, :create, :show, :destroy] 
      
      # Kullanıcı Girişi (Basit oturum oluşturma)
      post 'login', to: 'sessions#create' 
    end
  end
end