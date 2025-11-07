import { defineConfig } from "cypress";
// Video düzeltme için gerekli Node paketleri
const execSh = require('exec-sh');
const fs = require('fs');

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3001',
    specPattern: "cypress/e2e/**/*.{js,jsx,ts,tsx}",
    
    setupNodeEvents(on, config) {
      
      // 1. SİYAH VİDEO DÜZELTMELERİ (Tarayıcı Ayarları)
      on('before:browser:launch', (browser: any, launchOptions: any) => {
        
        // Electron tarayıcısında (headless modda) donanım hızlandırmasını devre dışı bırakır.
        if (browser.name === 'electron' && browser.isHeadless) {
          if (!launchOptions.args) {
             launchOptions.args = [];
          }
          
          // --- SİYAH VİDEO İÇİN NİHAİ VE AGRESİF DÜZELTMELER ---
          launchOptions.args.push('--disable-gpu'); // GPU'yu kapat
          launchOptions.args.push('--disable-dev-shm-usage'); // Linux bellek sorununu çöz
          launchOptions.args.push('--no-sandbox'); // Güvenlik kısıtlamalarını esnetir
        }
        return launchOptions;
      });

      // 2. VİDEO DÖNÜŞÜMÜ (FFmpeg)
      on('after:run', (results: any) => { 
        if (results.runs) {
          (results.runs as any[]).forEach((run: any) => { 
            const videoPath = run.video;
            // Video dosyası hiç oluşmadıysa veya bulunmuyorsa devam etme
            if (!videoPath || !fs.existsSync(videoPath)) return;

            const tempPath = `${videoPath}.temp.mp4`;

            // Videoyu FFmpeg ile yeniden kodlama komutu (Daha uyumlu format)
            const ffmpegCommand = `ffmpeg -i ${videoPath} -c:v libx264 -preset medium -crf 23 -y ${tempPath}`;

            console.log(`[FFMPEG] Video düzeltiliyor: ${videoPath}`);
            try {
              // Komutu senkronize çalıştırır
              execSh.sync(ffmpegCommand, { stdio: 'inherit' }); 
              
              // Eski bozuk videoyu sil ve yenisini orijinal isimle kaydet
              fs.unlinkSync(videoPath);
              fs.renameSync(tempPath, videoPath);

              console.log(`[FFMPEG] Video başarıyla düzeltildi: ${videoPath}`);
            } catch (error) {
              console.error(`[FFMPEG HATA] Video düzeltilirken sorun oluştu!`, error);
              fs.existsSync(tempPath) && fs.unlinkSync(tempPath);
            }
          });
        }
      });
    },
  },
  // Video ayarları
  video: true,
  videoCompression: 32, 
  screenshotOnRunFailure: true,
});