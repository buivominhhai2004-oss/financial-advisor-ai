const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const MODEL = 'gemini-2.5-flash'; 
const BASE_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;

export const askGemini = async (prompt, contextObj = {}) => {
  if (!API_KEY || API_KEY === 'your_gemini_api_key_here') {
    throw new Error('Chưa cấu hình API Key. Vui lòng điền VITE_GEMINI_API_KEY trong file .env.local');
  }

  const {
    profileSummary = 'Unauthenticated Guest',
    portfolioHoldings = 'Empty portfolio / No holdings',
    marketData = 'No specific market data mapped yet',
    newsHeadlines = 'No relevant headlines',
  } = contextObj;

  const currentDateStr = new Date().toLocaleString('vi-VN', { 
    timeZone: 'Asia/Ho_Chi_Minh',
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    hour: '2-digit', 
    minute: '2-digit'
  });

  const systemContext = `You are a strict, helpful financial AI assistant.
Current Date and Time (Vietnam Time): ${currentDateStr}

Requirements:
- be helpful and concise
- explain concepts in extremely simple language
- NEVER claim certainty about the future
- DO NOT hallucinate data
- DO NOT promise investment returns
- DO NOT issue direct "buy" or "sell" orders
- ALWAYS include a disclaimer that this is educational information, not financial advice.

=== USER PROFILE SUMMARY ===
${profileSummary}

=== PORTFOLIO HOLDINGS ===
${portfolioHoldings}

=== CURRENT MARKET DATA ===
${marketData}

=== RELEVANT HEADLINES ===
${newsHeadlines}

=== USER QUESTION ===
${prompt}`;

  try {
    const res = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: systemContext }] }]
      })
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(`Lỗi API (${res.status}): ${errorData?.error?.message || 'Có thể API Key không hợp lệ.'}`);
    }

    const data = await res.json();
    if (data.candidates && data.candidates.length > 0) {
      return data.candidates[0].content.parts[0].text;
    }
    return "I couldn't generate a response.";
  } catch (err) {
    console.error("Gemini Error:", err);
    throw err;
  }
};
