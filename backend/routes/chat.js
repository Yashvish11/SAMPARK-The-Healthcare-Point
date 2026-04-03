const express = require('express');
const { auth } = require('../middleware/auth');

const router = express.Router();

// AI Chatbot responses for first-aid guidance
const firstAidResponses = {
  'burn': 'For burns: Cool the burn under cool running water for 10-15 minutes. Cover with a sterile bandage. Do not apply ice or butter. Seek medical help for severe burns.',
  'cut': 'For cuts: Apply direct pressure with a clean cloth to stop bleeding. Clean the wound with water. Apply antibiotic ointment and cover with a bandage. Seek medical help if bleeding doesn\'t stop.',
  'choking': 'For choking: Encourage coughing if the person can cough. Perform Heimlich maneuver if the person cannot breathe. Call emergency services immediately if the person loses consciousness.',
  'fever': 'For fever: Rest and stay hydrated. Take over-the-counter fever reducers like acetaminophen or ibuprofen. Seek medical help if fever is above 103°F or persists for more than 3 days.',
  'headache': 'For headache: Rest in a quiet, dark room. Apply a cold compress to your forehead. Stay hydrated. Consider over-the-counter pain relievers. Seek medical help if headache is severe or sudden.',
  'sprain': 'For sprains: Follow RICE - Rest, Ice, Compress, Elevate. Apply ice for 15-20 minutes every 2-3 hours. Keep the injured area elevated. Seek medical help if pain is severe.',
  'nausea': 'For nausea: Stay hydrated with small sips of water or clear liquids. Avoid strong smells and heavy foods. Rest. Consider ginger tea or over-the-counter anti-nausea medication.',
  'default': 'I can help with first-aid guidance. Please describe your symptoms or the medical issue you\'re experiencing. For emergencies, please call emergency services immediately.'
};

// Simple keyword matching for AI responses
function getAIResponse(message) {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('burn')) return firstAidResponses.burn;
  if (lowerMessage.includes('cut') || lowerMessage.includes('wound') || lowerMessage.includes('bleeding')) return firstAidResponses.cut;
  if (lowerMessage.includes('choking') || lowerMessage.includes('choke')) return firstAidResponses.choking;
  if (lowerMessage.includes('fever')) return firstAidResponses.fever;
  if (lowerMessage.includes('headache')) return firstAidResponses.headache;
  if (lowerMessage.includes('sprain') || lowerMessage.includes('twist')) return firstAidResponses.sprain;
  if (lowerMessage.includes('nausea') || lowerMessage.includes('vomit')) return firstAidResponses.nausea;
  
  return firstAidResponses.default;
}

// Chat with AI chatbot
router.post('/ai', auth, async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ message: 'Message is required' });
    }

    // Simulate AI response (in production, integrate with actual AI service)
    const aiResponse = getAIResponse(message);

    res.json({
      response: aiResponse,
      timestamp: new Date(),
      disclaimer: 'This is general first-aid guidance. For medical emergencies, please contact emergency services immediately.'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get chat history (placeholder - in production, store in database)
router.get('/history', auth, async (req, res) => {
  try {
    // In production, fetch from database
    res.json({ messages: [] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;




