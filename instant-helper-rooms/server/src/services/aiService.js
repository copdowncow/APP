const { ROOM_CONFIG } = require('../../../shared/constants');

const AI_RESPONSES = [
  "Great question! Let me break this down for you. The key here is to understand the fundamentals first, then build from there.",
  "Based on what you've described, I'd recommend starting with a systematic approach. First, identify the root cause, then address it step by step.",
  "This is a common challenge. The most effective solution usually involves simplifying the problem into smaller, manageable parts.",
  "From my analysis, there are three main aspects to consider here: the immediate solution, the long-term implications, and the edge cases you should watch out for.",
  "Excellent point! Let me provide some context that might help clarify things. This type of situation typically has a few possible approaches...",
  "I can help with that! The short answer is: it depends on your specific constraints. But here's a general framework that works well...",
  "Let me think through this carefully. The core issue seems to be about trade-offs. Here's how I'd evaluate them...",
  "Good thinking! The approach you're considering has merit. Let me add some nuance and potential alternatives to consider.",
];

const FOLLOW_UP_PHRASES = [
  "Does that help clarify things?",
  "Let me know if you need more details on any part of this.",
  "Feel free to ask follow-up questions!",
  "Happy to dive deeper into any aspect of this.",
  "Is there a specific part you'd like me to expand on?",
];

class AIService {
  constructor() {
    this._responseIndex = 0;
  }

  /**
   * Generate a contextual AI response based on the question and message
   * @param {string} question - The room's original question
   * @param {string} userMessage - The user's latest message
   * @returns {Promise<string>}
   */
  async generateResponse(question, userMessage) {
    // Simulate AI thinking time
    await this._delay(ROOM_CONFIG.AI_RESPONSE_DELAY_MS + Math.random() * 800);

    const base = AI_RESPONSES[this._responseIndex % AI_RESPONSES.length];
    this._responseIndex++;

    const followUp = FOLLOW_UP_PHRASES[Math.floor(Math.random() * FOLLOW_UP_PHRASES.length)];

    // Build a contextually-flavored response
    return `${base} ${this._buildContextualHint(question, userMessage)} ${followUp}`;
  }

  /**
   * Generate initial greeting when user joins
   * @param {string} question
   * @returns {Promise<string>}
   */
  async generateWelcome(question) {
    await this._delay(800);
    return `Welcome to your help room! I'm your AI assistant. I see you're asking about: "${question}". I'm here to help. Feel free to share more context and I'll do my best to assist. Other participants may also join to collaborate!`;
  }

  _buildContextualHint(question, userMessage) {
    const combined = `${question} ${userMessage}`.toLowerCase();

    if (combined.includes('error') || combined.includes('bug') || combined.includes('fix')) {
      return 'For debugging issues like this, checking the logs first is usually the fastest path to resolution.';
    }
    if (combined.includes('how') || combined.includes('explain')) {
      return 'To explain this clearly: think of it as a layered system where each layer handles a specific concern.';
    }
    if (combined.includes('best') || combined.includes('recommend')) {
      return 'Industry best practices suggest prioritizing reliability and maintainability over premature optimization.';
    }
    if (combined.includes('why')) {
      return 'The reasoning behind this design is rooted in scalability and separation of concerns.';
    }

    return 'The context you provided gives me a good starting point to formulate a targeted solution.';
  }

  _delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

module.exports = new AIService();
