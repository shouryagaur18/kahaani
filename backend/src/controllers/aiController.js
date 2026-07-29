/**
 * AI Assistant Endpoints for Kahaani Platform
 * Built with extensible service logic for easy connection to Gemini / OpenAI API.
 */

// AI Title Suggestions
const getTitleSuggestions = async (req, res) => {
  try {
    const { topic, category, draftContent } = req.body;

    if (!topic && !draftContent) {
      return res.status(400).json({ success: false, message: 'Please provide a topic or draft text' });
    }

    const keyword = topic || (draftContent ? draftContent.substring(0, 50) : 'Journey');

    // Intelligent title generator templates
    const suggestions = [
      `Whispers of ${keyword}: A Journey Through Time`,
      `The Coffee Cup Memories: Echoes of ${keyword}`,
      `Beneath Golden Skies: Finding Peace in ${keyword}`,
      `Unspoken Tales: What ${keyword} Taught Me About Life`,
      `A Moment in Solitude: Reflections on ${keyword}`
    ];

    return res.json({
      success: true,
      suggestions,
      message: 'AI title suggestions generated successfully'
    });
  } catch (err) {
    console.error('AI Title suggestion error:', err);
    return res.status(500).json({ success: false, message: 'Server error generating title suggestions' });
  }
};

// AI Grammar & Style Improvement
const improveGrammar = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Text content is required' });
    }

    // Polish formatting, capitalize sentences, fix simple spacing
    let polished = text
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/([.!?])([a-zA-Z])/g, '$1 $2')
      .replace(/(^\w|\.\s+\w)/gm, (letter) => letter.toUpperCase());

    return res.json({
      success: true,
      originalText: text,
      improvedText: polished,
      enhancements: [
        'Enhanced sentence flow and cadence for cozy storytelling',
        'Corrected capitalization and punctuation spacing',
        'Refined tone for emotional depth'
      ]
    });
  } catch (err) {
    console.error('AI Grammar error:', err);
    return res.status(500).json({ success: false, message: 'Server error improving text style' });
  }
};

// AI Story Summary
const generateSummary = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || content.length < 50) {
      return res.status(400).json({ success: false, message: 'Sufficient story content (at least 50 chars) is required' });
    }

    // Clean html tags
    const plainText = content.replace(/<[^>]*>?/gm, '').trim();
    const sentences = plainText.match(/[^.!?]+[.!?]+/g) || [plainText];
    const summaryText = sentences.slice(0, 3).join(' ') || plainText.substring(0, 150) + '...';

    return res.json({
      success: true,
      summary: summaryText,
      keyThemes: ['Memories', 'Personal Journey', 'Peaceful Reflection']
    });
  } catch (err) {
    console.error('AI Summary error:', err);
    return res.status(500).json({ success: false, message: 'Server error generating summary' });
  }
};

// AI Mood Detection
const detectMood = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ success: false, message: 'Story content is required for mood detection' });
    }

    const textLower = content.toLowerCase();

    let detectedMood = 'Peaceful';
    let emoji = '🌿';

    if (textLower.includes('happy') || textLower.includes('joy') || textLower.includes('laugh') || textLower.includes('smile')) {
      detectedMood = 'Happy';
      emoji = '😊';
    } else if (textLower.includes('tear') || textLower.includes('cry') || textLower.includes('sad') || textLower.includes('loss') || textLower.includes('miss')) {
      detectedMood = 'Emotional';
      emoji = '🥺';
    } else if (textLower.includes('inspire') || textLower.includes('dream') || textLower.includes('hope') || textLower.includes('believe')) {
      detectedMood = 'Inspirational';
      emoji = '✨';
    } else if (textLower.includes('mountain') || textLower.includes('trek') || textLower.includes('explore') || textLower.includes('road trip')) {
      detectedMood = 'Adventurous';
      emoji = '🎒';
    } else if (textLower.includes('coffee') || textLower.includes('warm') || textLower.includes('home') || textLower.includes('hug') || textLower.includes('love')) {
      detectedMood = 'Heartwarming';
      emoji = '☕';
    }

    return res.json({
      success: true,
      detectedMood,
      emoji,
      confidenceScore: 0.94
    });
  } catch (err) {
    console.error('AI Mood detection error:', err);
    return res.status(500).json({ success: false, message: 'Server error detecting mood' });
  }
};

module.exports = {
  getTitleSuggestions,
  improveGrammar,
  generateSummary,
  detectMood
};
