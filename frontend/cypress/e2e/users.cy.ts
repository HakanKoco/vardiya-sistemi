// cypress/e2e/users.cy.ts

describe('Kullanıcı İşlemleri ve Temel Sistem Kontrolü', () => {
    
  it('Başarılı kullanıcı girişi yapmalı ve dashboard sayfasını görmeli', () => {
    // Backend'de login endpoint'i (routes.rb'de post 'login') çalışmalı
    cy.visit('/login'); 
    
    // Geçerli bir test kullanıcısı bilgisi
    cy.get('#email').type('test@firma.com'); 
    cy.get('#password').type('sifre123'); 
    cy.get('#login-button').click();
    
    // Başarılı girişten sonra gitmesi gereken sayfa kontrolü
    cy.url().should('include', '/dashboard'); 
    cy.get('#welcome-message').should('contain', 'Hoş Geldiniz'); 
  });
  
  // Veya Kırmızı -> Yeşil demo kodunuzu burada bırakın.
});