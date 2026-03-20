const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const getChatResponse = async (userMessage, pregnancyContext) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const { week, symptoms, recentVitals } = pregnancyContext;

    const prompt = `You are a supportive maternal health assistant helping pregnant women.

Context:
•⁠  ⁠User is ${week} weeks pregnant
•⁠  ⁠Recent symptoms: ${symptoms || 'none reported'}
•⁠  ⁠Latest vitals: ${recentVitals ? JSON.stringify(recentVitals) : 'not available'}

User question: ${userMessage}

Provide helpful, evidence-based advice in a warm, supportive tone. Keep responses concise (3-4 sentences). Always remind users to consult their healthcare provider for medical decisions. If the question indicates an emergency (severe pain, bleeding, difficulty breathing), immediately advise them to seek medical attention.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    return text;
  } catch (error) {
    console.error('Gemini API error:', error);
    throw new Error('Unable to generate AI response. Please try again.');
  }
};

const getPersonalizedAdvice = async (pregnancyContext) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const { week, symptoms, recentVitals, healthConditions } = pregnancyContext;

    const prompt = `Generate 3 personalized health tips for a pregnant woman.

Context:
•⁠  ⁠Week ${week} of pregnancy
•⁠  ⁠Recent symptoms: ${symptoms || 'none'}
•⁠  ⁠Health conditions: ${healthConditions || 'none'}
•⁠  ⁠Latest vitals: ${recentVitals ? JSON.stringify(recentVitals) : 'normal'}

Provide:
1.⁠ ⁠One tip about nutrition/diet
2.⁠ ⁠One tip about exercise/activity
3.⁠ ⁠One tip about symptom management or general wellness

Format each tip as a JSON object with:
•⁠  ⁠priority: "normal" or "high" (high if vitals are concerning)
•⁠  ⁠message: the advice text (2-3 sentences)
•⁠  ⁠category: "nutrition", "exercise", or "wellness"

Return ONLY a JSON array of 3 tip objects, nothing else. No markdown, no backticks.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();

    // Clean up response
    text = text.replace(/⁠ json/g, '').replace(/ ⁠/g, '').trim();

    // Parse JSON
    const advice = JSON.parse(text);

    return Array.isArray(advice) ? advice : [advice];
  } catch (error) {
    console.error('Gemini advice error:', error);
    
    // Fallback advice
    return [
      {
        priority: 'normal',
        message: 'Stay hydrated by drinking at least 8 glasses of water daily. This helps maintain amniotic fluid levels and reduces swelling.',
        category: 'nutrition'
      },
      {
        priority: 'normal',
        message: 'Light exercise like walking for 20-30 minutes daily is beneficial. It can help reduce back pain and improve mood.',
        category: 'exercise'
      },
      {
        priority: 'normal',
        message: 'Get plenty of rest and listen to your body\'s needs. Aim for 7-9 hours of sleep per night.',
        category: 'wellness'
      }
    ];
  }
};

module.exports = { getChatResponse, getPersonalizedAdvice };