const puppeteer = require('puppeteer');

async function runAutomation() {
    try {
        // Tarayıcıyı başlat
        const browser = await puppeteer.launch({
            headless: false, // Görünür modda çalıştır
            defaultViewport: null // Tam ekran
        });

        // Yeni sayfa aç
        const page = await browser.newPage();

        // Siteye git
        await page.goto('https://smartpanel10.online/BetcioBonus/UyelereOzelSorgula', {
            waitUntil: 'networkidle0'
        });

        console.log('Siteye başarıyla giriş yapıldı');

        // XPath işlemleri buraya eklenecek
        // Örnek: await page.$x('your-xpath-here')

        // İşlem tamamlandığında tarayıcıyı kapatma
        // await browser.close();

    } catch (error) {
        console.error('Bir hata oluştu:', error);
    }
}

runAutomation();
