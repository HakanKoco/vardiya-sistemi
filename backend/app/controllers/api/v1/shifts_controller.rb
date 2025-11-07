module Api
  module V1
    class ShiftsController < ApplicationController
      # Tüm vardiyaları JSON formatında döndürür
      def index
        # Veritabanından tüm Shift kayıtlarını çeker
        @shifts = Shift.all
        render json: @shifts
      end

      # Yeni vardiya oluşturma ve KRİTİK Çakışma Kontrolü
      def create
        @shift = Shift.new(shift_params)

        # 1. Çakışma Kontrolü Mantığı
        # Aynı kullanıcının, verilen zaman aralığıyla çakışan başka bir vardiyası olup olmadığını kontrol eder.
        
        conflict_shifts = Shift.where(user_id: @shift.user_id)
                               .where.not(id: @shift.id)
                               # Çakışma kuralı: Yeni başlangıç, mevcudun bitişinden önce VE Yeni bitiş, mevcudun başlangıcından sonra olmalı
                               .where('start_time < ? AND end_time > ?', 
                                      @shift.end_time, @shift.start_time)
        
        if conflict_shifts.any?
          # Çakışma varsa Hata döndür (Cypress'in beklediği 409 Conflict)
          render json: { error: "Seçilen kullanıcı için mevcut zaman diliminde çakışan vardiya bulundu!" }, status: :conflict 
          return
        end

        # 2. Kaydetme
        if @shift.save
          render json: @shift, status: :created
        else
          render json: @shift.errors, status: :unprocessable_entity
        end
      end

      # Test Temizliği Metodu (Cypress'in DELETE /api/v1/shifts/cleanup isteği için)
      def cleanup
        # Tüm vardiyaları siler. Bu, her test çalıştırıldığında temiz bir başlangıç sağlar.
        Shift.destroy_all
        head :no_content # 204 No Content (Başarılı Silme)
      end

      private

      # Güvenli parametreler
      def shift_params
        params.require(:shift).permit(:name, :start_time, :end_time, :user_id)
      end
    end
  end
end