# cypress/e2e/vardiya.feature

Feature: Vardiya Yönetimi ve Oluşturma
  Uçtan uca testler, kullanıcıların sisteme başarılı bir şekilde giriş yapıp, vardiya oluşturabildiğini doğrular.

  @BasariliSenaryo
  Scenario: Başarılı Vardiya Oluşturma Akışı
    Given "test@firma.com" kullanıcısı sisteme başarılı bir şekilde giriş yapmış olsun
    When Kullanıcı "Yeni Vardiya Oluştur" butonuna tıklar
    And Vardiya başlangıç saatini "09:00" ve bitiş saatini "17:00" olarak belirler
    And Vardiyayı kaydeder
    Then Takvim ekranında oluşturulan "09:00 - 17:00" vardiyasını görmeli
    
  @HataSenaryosu
  Scenario: Giriş Yapmadan Vardiya Oluşturma Hata Vermeli
    Given Kullanıcı giriş yapmamış olsun
    When "Vardiya Oluştur" butonuna tıklar
    Then Kullanıcı "Giriş yapmanız gerekiyor" hata mesajını görmeli