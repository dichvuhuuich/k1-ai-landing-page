import OpenAI from 'https://esm.sh/openai@4.28.0';

// Initialize OpenAI client
const openai = new OpenAI({
    apiKey: 'sk-4bd27113b7dc78d1-lh6jld-f4f9c69f',
    baseURL: 'https://9router.vuhai.io.vn/v1',
    dangerouslyAllowBrowser: true // Required for client-side execution
});

const MODEL_NAME = 'ces-chatbot-gpt-5.4';

document.addEventListener('DOMContentLoaded', () => {

    /* --- UI INTERACTIVITY --- */

    // Smooth Scrolling for Nav Links
    document.querySelectorAll('.nav-links a').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // Mobile Menu Toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
            navLinks.style.flexDirection = 'column';
            navLinks.style.position = 'absolute';
            navLinks.style.top = '100%';
            navLinks.style.left = '0';
            navLinks.style.width = '100%';
            navLinks.style.background = 'rgba(15, 23, 42, 0.95)';
            navLinks.style.padding = '20px';
            navLinks.style.borderBottom = '1px solid rgba(255,255,255,0.1)';
        });
    }

    /* --- CHATBOT WIDGET LOGIC --- */

    const chatbotToggle = document.getElementById('chatbot-toggle');
    const chatbotWindow = document.getElementById('chatbot-window');
    const chatbotClose = document.getElementById('chatbot-close');
    const chatbotMessages = document.getElementById('chatbot-messages');
    const chatbotInput = document.getElementById('chatbot-input');
    const chatbotSendBtn = document.getElementById('chatbot-send');

    // Conversation history to send to LLM
    let messages = [
        {
            role: 'system',
            content: `Bạn là trợ lý AI thông minh trên website portfolio cá nhân của Huy - một kỹ sư AI Automation. 
Nhiệm vụ của bạn là tư vấn cho khách hàng về các dịch vụ: Tích hợp LLM, Xây dựng AI Chatbot, và Tự động hóa quy trình. 
Hãy trả lời ngắn gọn, lịch sự, thân thiện và chuyên nghiệp.`
        }
    ];

    // Toggle Chat Window
    chatbotToggle.addEventListener('click', () => {
        chatbotWindow.classList.toggle('hidden');
        if (!chatbotWindow.classList.contains('hidden')) {
            chatbotInput.focus();
            chatbotToggle.classList.remove('shadow-glow'); // Stop glowing once opened
        }
    });

    chatbotClose.addEventListener('click', () => {
        chatbotWindow.classList.add('hidden');
    });

    // function to parse Markdown using Marked.js
    function parseMarkdown(text) {
        if (typeof marked !== 'undefined') {
            return marked.parse(text);
        }
        return text;
    }

    // Add message to UI
    function appendMessage(role, content) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${role}`;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        if (role === 'bot') {
            contentDiv.innerHTML = parseMarkdown(content);
        } else {
            contentDiv.textContent = content; // User text is raw text to prevent XSS
        }
        
        messageDiv.appendChild(contentDiv);
        chatbotMessages.appendChild(messageDiv);
        
        // Auto-scroll to bottom
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    }

    // Add typing indicator
    function showTypingIndicator() {
        const indicator = document.createElement('div');
        indicator.className = 'typing-indicator';
        indicator.id = 'typing-indicator';
        indicator.innerHTML = `
            <div class="dot"></div>
            <div class="dot"></div>
            <div class="dot"></div>
        `;
        chatbotMessages.appendChild(indicator);
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    }

    // Remove typing indicator
    function removeTypingIndicator() {
        const indicator = document.getElementById('typing-indicator');
        if (indicator) {
            indicator.remove();
        }
    }

    // Handle sending message
    async function sendMessage() {
        const text = chatbotInput.value.trim();
        if (!text) return;

        // Clear input
        chatbotInput.value = '';

        // Add user message to UI
        appendMessage('user', text);
        
        // Add to history
        messages.push({ role: 'user', content: text });

        // Show "typing..."
        showTypingIndicator();

        try {
            // Call OpenAI compatible API
            const completion = await openai.chat.completions.create({
                messages: messages,
                model: MODEL_NAME,
                temperature: 0.7,
                max_tokens: 500
            });

            removeTypingIndicator();

            const responseMessage = completion.choices[0].message.content;
            
            // Add bot reply to UI
            appendMessage('bot', responseMessage);
            
            // Add to history
            messages.push({ role: 'assistant', content: responseMessage });

        } catch (error) {
            console.error('Lỗi khi gọi API:', error);
            removeTypingIndicator();
            appendMessage('bot', 'Xin lỗi, tôi đang gặp sự cố kết nối. Vui lòng thử lại sau hoặc liên hệ trực tiếp với Huy qua email!');
        }
    }

    // Listeners for Send button and Enter key
    chatbotSendBtn.addEventListener('click', sendMessage);
    
    chatbotInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

});
