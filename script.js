document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatMessages = document.getElementById('chat-messages');

    // ==========================================
    // ÖNEMLİ: BURAYA KENDİ GEMINI API ANAHTARINI GİRMELİSİN!
    // ==========================================
    // API Anahtarı almak için şu adrese git: https://aistudio.google.com/app/apikey
    // Aldığın API anahtarını aşağıdaki tırnak işaretleri içine yapıştır.
    const API_KEY = "AIzaSyDHH9sh7X6q1gr0Z4hUEg3MmO3EPy7QJSU"; 

    // Mesaj Ekleme Fonksiyonu
    function addMessage(text, isUser) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isUser ? 'user-message' : 'ai-message'}`;

        const avatarHtml = isUser 
            ? '<i class="fa-solid fa-user"></i>' 
            : '<img src="logo.jpg" alt="Imprex" style="width: 100%; height: 100%; object-fit: cover;">';
        
        messageDiv.innerHTML = `
            <div class="avatar ${isUser ? '' : 'logo-avatar'}">${avatarHtml}</div>
            <div class="message-content">
                <p>${text}</p>
            </div>
        `;

        chatMessages.appendChild(messageDiv);
        scrollToBottom();
    }

    // Yazıyor (Loading) Animasyonu Ekleme
    function addTypingIndicator() {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message ai-message typing-box';
        messageDiv.id = 'typing-indicator';
        
        messageDiv.innerHTML = `
            <div class="avatar logo-avatar"><img src="logo.jpg" alt="Imprex" style="width: 100%; height: 100%; object-fit: cover;"></div>
            <div class="message-content">
                <div class="typing-indicator">
                    <span></span><span></span><span></span>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(messageDiv);
        scrollToBottom();
    }

    // Yazıyor Animasyonunu Kaldırma
    function removeTypingIndicator() {
        const indicator = document.getElementById('typing-indicator');
        if (indicator) {
            indicator.remove();
        }
    }

    // Sohbeti En Alta Kaydırma
    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Form Gönderimi (Kullanıcı mesaj attığında)
    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const text = userInput.value.trim();
        if (!text) return;

        // Kullanıcı girişini temizle ve mesajı ekle
        userInput.value = '';
        addMessage(text, true);
        addTypingIndicator();

        // --- EASTER EGGS (Gizli Sürprizler) Başlangıcı ---
        const lowerText = text.toLowerCase();
        
        // 1. Easter Egg: Adın nereden geliyor / Titan
        if (lowerText.includes("adın nereden geliyor") || lowerText.includes("adin nereden geliyor") || lowerText.includes("ismin nereden geliyor")) {
            setTimeout(() => {
                removeTypingIndicator();
                addMessage("Benim öncülüm olan Titan yok artık, sadece **ben varım**. Onun bıraktığı yerden çok daha güçlü bir şekilde doğdum.", false);
            }, 1000); // 1 saniye bekletip cevap veriyor (daha gerçekçi hissettirmesi için)
            return; // Çıkış yap, API'ye göndermeye gerek yok
        }

        // 2. Easter Egg: Seni kim tasarladı / kim yaptı
        if (lowerText.includes("seni kim tasarladı") || lowerText.includes("seni kim yaptı") || lowerText.includes("senin yapımcın kim")) {
            setTimeout(() => {
                removeTypingIndicator();
                addMessage("Beni **Google**'ın altyapısı ve dahi geliştiricim **Bayram** tasarladı. 🚀", false);
            }, 1000);
            return;
        }
        // --- EASTER EGGS Bitişi ---

        // API anahtarı boşsa uyarı ver
        if (API_KEY === "BURAYA_API_ANAHTARINIZI_YAPIŞTIRIN" || API_KEY === "") {
            removeTypingIndicator();
            addMessage("⚠️ <strong>Hata:</strong> API Anahtarı eksik! Lütfen Google AI Studio'dan bir API numarası alıp <code>script.js</code> içindeki <code>API_KEY</code> değişkenine yapıştırın.", false);
            return;
        }

        try {
            // Google Gemini API'sine İstek Gönderme
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: text
                        }]
                    }]
                })
            });

            const data = await response.json();
            removeTypingIndicator();

            if (data.error) {
                // Eğer API'dan bir hata dönerse ekrana bas
                addMessage("API Hatası: " + data.error.message, false);
            } else {
                // Başarılı olursa Gemini'nin cevabını al
                const aiResponseText = data.candidates[0].content.parts[0].text;
                
                // Gelen metindeki kalın yazıları (**kalın**) ve satır atlamalarını HTML'e çeviriyoruz düzgün görünsün diye
                let formattedText = aiResponseText
                    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                    .replace(/\*(.*?)\*/g, '<em>$1</em>')
                    .replace(/\n/g, '<br>');

                addMessage(formattedText, false);
            }

        } catch (error) {
            removeTypingIndicator();
            addMessage("Sistemsel bir hata oluştu. Lütfen internet bağlantınızı kontrol edin.", false);
            console.error(error);
        }
    });

    // Sayfa başlangıcında da uyarı verebiliriz (isteğe bağlı)
    if (API_KEY === "BURAYA_API_ANAHTARINIZI_YAPIŞTIRIN" || API_KEY === "") {
        console.warn("API Anahtarı bulunamadı! Lütfen script.js'yi düzenleyip API anahtarınızı ekleyin.");
    }
});
