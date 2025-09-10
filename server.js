const express = require('express');
const bodyParser = require('body-parser');
const puppeteer = require('puppeteer');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.json());
app.use(express.static('public'));

// Ana sayfa
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Bonus sorgulama endpoint'i
app.post('/check-bonus', async (req, res) => {
    const { username } = req.body;
    
    try {
        // Tarayıcıyı başlat (Render.com için özel ayarlar)
        const browser = await puppeteer.launch({
            headless: "new",
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--single-process'
            ]
        });

        const page = await browser.newPage();

        // Siteye git
        await page.goto('https://smartpanel10.online/BetcioBonus/UyelereOzelSorgula', {
            waitUntil: 'networkidle0'
        });

        // Kullanıcı adını gir
        await page.waitForXPath('//*[@id="PanelKullaniciAdi"]');
        const [usernameInput] = await page.$x('//*[@id="PanelKullaniciAdi"]');
        await usernameInput.type(username);

        // İlk butona tıkla
        await page.waitForXPath('/html/body/div[1]/main/form/input[1]');
        const [submitButton] = await page.$x('/html/body/div[1]/main/form/input[1]');
        await submitButton.click();

        // Onay butonunu bekle ve tıkla
        await page.waitForXPath('//*[@id="confirmSubmit"]', { visible: true });
        const [confirmButton] = await page.$x('//*[@id="confirmSubmit"]');
        await confirmButton.click();

        // Sonucu bekle ve oku
        await page.waitForXPath('/html/body/pre', { visible: true });
        const [resultElement] = await page.$x('/html/body/pre');
        const rawResult = await page.evaluate(el => el.textContent, resultElement);

        // Tarayıcıyı kapat
        await browser.close();

        // Sonucu analiz et
        let status = 'error';
        let message = '';
        let bonusType = '';

        if (rawResult.includes('Kullanıcı adı bulunamamıştır')) {
            status = 'error';
            message = 'Kullanıcı adı bulunamadı';
        } 
        else if (rawResult.includes('Şartlarınız bu promosyondan faydalanmak için uygun değildir')) {
            status = 'error';
            message = 'Şartlarınız Bu Promosyondan faydalanmak için uygun değildir';
        }
        else if (rawResult.startsWith('Şartlı 250TL')) {
            status = 'success';
            message = 'bonus_wheel';
            bonusType = 'conditional';
        }
        else if (rawResult.startsWith('Şartsız 250 TL')) {
            status = 'success';
            message = 'bonus_wheel';
            bonusType = 'unconditional';
        }
        else {
            status = 'error';
            message = 'Beklenmeyen bir yanıt alındı: ' + rawResult;
        }

        // Sonucu döndür
        res.json({ 
            status,
            message,
            bonusType,
            rawResult 
        });
    } catch (error) {
        console.error('Hata:', error);
        res.status(500).json({ error: 'Bir hata oluştu: ' + error.message });
    }
});

// Sunucuyu başlat
app.listen(port, () => {
    console.log(`Sunucu ${port} portunda çalışıyor`);
});