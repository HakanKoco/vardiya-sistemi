describe('Vardiya Yönetim Sistemi Kritik Testleri', () => {
    // API ve Frontend URL tanımları
    const FRONTEND_URL: string = 'http://localhost:3001';
    const API_URL = 'http://localhost:3000/api/v1/shifts'; 
    const CLEANUP_URL = 'http://localhost:3000/api/v1/shifts/cleanup'; 
    const TEST_USER_ID: string = '1';
    
    /**
     * Cypress testi için gelecekteki bir zamanı ISO formatında döndüren yardımcı fonksiyon
     */
    const getFutureTime = (hoursFromNow: number): string => {
        const date = new Date();
        date.setDate(date.getDate() + 1); // Yarın
        date.setHours(date.getHours() + hoursFromNow);
        date.setMinutes(0);
        date.setSeconds(0);
        date.setMilliseconds(0);
        // datetime-local input'u için format
        return date.toISOString().substring(0, 16);
    };

    // Her testten önce veritabanını temizle ve sayfayı yükle
    beforeEach(() => {
        // 1. Veritabanını temizle
        cy.request('DELETE', CLEANUP_URL);
        
        // 2. API isteklerini izlemeye başla
        cy.intercept('POST', API_URL).as('createShift');
        
        // 3. Frontend sayfasını ziyaret et
        cy.visit(FRONTEND_URL);

        // KRİTİK: Sayfanın yüklenmesini bekle
        cy.contains('h1', 'Vardiya Yönetim Sistemi', { timeout: 10000 }).should('be.visible');
    });

    it('1. Başarılı bir vardiya eklenmeli ve listede görünmelidir (Temel Başarı)', () => {
        const vardiyaAdi: string = 'A Takımı Sabit Vardiya';
        const start: string = getFutureTime(10); 
        const end: string = getFutureTime(18); 

        // Formu Doldur
        cy.get('#user-id').clear().type(TEST_USER_ID);
        cy.get('#shift-name').type(vardiyaAdi);
        cy.get('#start-time').type(start);
        cy.get('#end-time').type(end);
        
        // Formu Gönder
        cy.get('#submit-shift').click();

        // API isteğinin 201 koduyla başarıyla tamamlanmasını bekle
        cy.wait('@createShift').its('response.statusCode').should('eq', 201);
        cy.wait(500); // UI DOM'u güncellemeden önce bekle

        // Başarı Mesajını Kontrol Et
        cy.get('[data-cy="message-box"]') 
          .should('be.visible')
          .and('contain', 'Vardiya başarıyla eklendi');

        // Listenin güncellendiğini kontrol et
        cy.get('#shift-table').should('contain', vardiyaAdi);
        
        // 🚨 KANIT 1: Başarılı ekleme ekran görüntüsü
        cy.screenshot('1_Vardiya_Ekleme_Kaniti');
    });

    it('2. Aynı kullanıcıya çakışan bir vardiya eklenmeye çalışıldığında hata mesajı gösterilmelidir (Kritik İş Mantığı)', () => {
        const initialShiftName: string = 'API ile Eklenen Ön Koşul Vardiyası';
        const conflictShiftName: string = 'Çakışma Testi Vardiya';
        
        // --- Adım A: İlk Vardiyayı DİREKT API ÜZERİNDEN Ekle (Ön Koşul) ---
        const start1: string = getFutureTime(8); 
        const end1: string = getFutureTime(16); 
        
        // UI testlerinde ön koşulları direkt API ile oluşturmak stabiliteyi artırır.
        cy.request('POST', API_URL, {
            shift: {
                name: initialShiftName,
                start_time: start1,
                end_time: end1,
                user_id: parseInt(TEST_USER_ID)
            }
        }).its('status').should('eq', 201);

        // Sayfayı yeniden yükle ki yeni eklenen vardiya UI'a gelsin
        cy.reload();
        // UI'ın yüklenmesini bekle
        cy.contains('Vardiya Yönetim Sistemi', { timeout: 10000 }).should('be.visible');
        cy.get('#shift-table').should('contain', initialShiftName);

        // --- Adım B: Çakışan Vardiyayı UI ÜZERİNDEN Ekle ---
        const startConflict: string = getFutureTime(12); // Çakışma 12:00'de başlar
        const endConflict: string = getFutureTime(20); 

        // Formu doldur
        cy.get('#user-id').clear().type(TEST_USER_ID); 
        cy.get('#shift-name').type(conflictShiftName);
        cy.get('#start-time').type(startConflict);
        cy.get('#end-time').type(endConflict);
        
        // Formu Gönder
        cy.get('#submit-shift').click();

        // API isteğinin 409 koduyla (Çakışma) tamamlanmasını bekle
        cy.wait('@createShift').its('response.statusCode').should('eq', 409); 

        cy.wait(500); // Hata mesajının görünmesi için bekle

        // Hata Mesajını Kontrol Et (Kritik Assertion)
        cy.get('[data-cy="message-box"]', { timeout: 10000 })
          .should('be.visible')
          .and('contain', 'Seçilen kullanıcı için mevcut zaman diliminde çakışan vardiya bulundu!');
        
        // Çakışan vardiyanın listeye EKLENMEDİĞİNİ kontrol et
        cy.get('#shift-table').should('not.contain', conflictShiftName);
        cy.get('#shift-table').should('contain', initialShiftName); 
        
        // 🚨 KANIT 2: Çakışma hatası ekran görüntüsü
        cy.screenshot('2_Vardiya_Cakisma_Ekleme_Kaniti');
    });
    
    // 🚨 KANIT 3: Tüm testler bittikten sonra sonuç ekranını yakala
    after(() => {
        // Bu komut, Cypress Runner'ın testlerin başarılı olduğunu gösteren yeşil ekranını kaydeder
        cy.screenshot('3_Tum_Testler_Basarili_Kanit', { capture: 'runner' });
    });
});