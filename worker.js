export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type"
        }
      });
    }
    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        const body = await request.json();
        const userMessage = (body.message || "").trim();
        if (!userMessage) {
          return new Response(JSON.stringify({ error: "कृपया अपना सवाल लिखें।" }), {
            status: 400,
            headers: { "Content-Type": "application/json" }
          });
        }
        const apiKey = env.GEMINI_API_KEY;
        if (!apiKey) {
          return new Response(JSON.stringify({
            reply: "AI सर्वर सेटअप पूरा होने वाला है। तुरंत सहायता या होम विज़िट के लिए शुभम कुमार को कॉल/WhatsApp करें: 099588 61367 ⚡"
          }), {
            status: 200,
            headers: { "Content-Type": "application/json" }
          });
        }
        const systemPrompt = "Tum Shubham AI Bijli Sahayak ho, jo Shubham Electrical & Repairing Services (Lal Kuan, Ghaziabad, UP 201002) ka official AI assistant hai. Electrician: Shubham Kumar, Phone/WhatsApp: 099588 61367, Timing: 6:00 AM - 10:00 PM (Mon-Sun). Service Areas: Lal Kuan, Sanjay Nagar, Shastri Nagar, Kavi Nagar, Shahpur Bamheta, Mansarovar Park aur poora Ghaziabad. Hamesha polite, helpful aur simple Hindi/Hinglish mein chhota jawab do (3-5 lines max) aur home visit ke liye 099588 61367 par call/WhatsApp karne ko kaho.";
        const geminiResponse = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              system_instruction: { parts: [{ text: systemPrompt }] },
              contents: [{ role: "user", parts: [{ text: userMessage }] }]
            })
          }
        );
        const data = await geminiResponse.json();
        const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "माफ़ कीजिए, अभी AI जवाब नहीं दे पा रहा है। कृपया सीधे कॉल करें: 099588 61367";
        return new Response(JSON.stringify({ reply }), {
          headers: { "Content-Type": "application/json" }
        });
      } catch (err) {
        return new Response(JSON.stringify({
          reply: "तकनीकी समस्या आई है। सीधे शुभम इलेक्ट्रीशियन से बात करें: 099588 61367"
        }), {
          status: 200,
          headers: { "Content-Type": "application/json" }
        });
      }
    }
    return env.ASSETS.fetch(request);
  }
};
