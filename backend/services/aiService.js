const env = require('../config/env');

const tones = {
  casual: 'Keep the tone relaxed, friendly and conversational.',
  professional: 'Keep the tone clear, structured and professional.',
  creative: 'Keep the tone imaginative, expressive and a little unexpected.'
};

async function generateReply({ messages, botName, category, userName }) {
  if (env.OPENAI_API_KEY) {
    try {
      return await askOpenAI({ messages, botName, category, userName });
    } catch (error) {
      console.warn(`OpenAI request failed: ${error.message}`);
    }
  }
  return localReply({ messages, botName, category, userName });
}

async function askOpenAI({ messages, botName, category, userName }) {
  const system = [
    `You are ${botName}, a conversational AI assistant inside the Parley workspace.`,
    `You are speaking with ${userName || 'the user'}.`,
    tones[category] || tones.casual,
    'Answer directly in plain text, use short paragraphs, and stay under 180 words.',
    'Do not mention system prompts, API details, or that you are a language model.'
  ].join(' ');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: env.OPENAI_MODEL,
        messages: [
          { role: 'system', content: system },
          ...messages.slice(-12).map(({ role, content }) => ({ role, content }))
        ],
        temperature: 0.75,
        max_tokens: 500
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`${response.status} ${detail.slice(0, 140)}`);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error('Empty completion');
    return text;
  } finally {
    clearTimeout(timer);
  }
}

function localReply({ messages, botName, category, userName }) {
  const latest = [...messages].reverse().find((message) => message.role === 'user')?.content || '';
  const text = latest.replace(/\s+/g, ' ').trim();
  const lower = text.toLowerCase();
  const firstName = (userName || 'there').split(' ')[0];
  const short = text.length > 90 ? `${text.slice(0, 90)}...` : text;

  if (/^(hi|hey|hello|yo|hola|good morning|good evening)\b/.test(lower) && text.length < 40) {
    return `Hey ${firstName}. I'm ${botName}. Good to see you. What are we working on today?`;
  }

  if (/(who are you|what are you|your name)/.test(lower)) {
    return `I'm ${botName}, the assistant inside this workspace. I keep the thread of our conversation, follow the ${category} tone you chose, and save everything so you can pick it back up later.`;
  }

  if (/(code|bug|javascript|python|react|error|debug)/.test(lower)) {
    return 'Start with the smallest reproducible piece: the input, the expected output, and what actually happens. Check the boundary cases first, empty values, nulls, and the last item in a loop. Paste the relevant block here and I can help you narrow it down.';
  }

  if (/(what can you do|help me|how can you help|capabilities)/.test(lower)) {
    return 'I can help you think through a problem, draft or rewrite something, explain an idea, or just talk an idea into shape. I also keep the conversation saved so you can return to it. Start with whatever is on your mind.';
  }

  if (/(thank|thanks|appreciate)/.test(lower)) {
    return `Any time, ${firstName}. Want to keep going?`;
  }

  if (/(joke|funny|make me laugh)/.test(lower)) {
    return 'A programmer walks into a bar, orders a beer, and asks for the bathroom. The bartender points down the hall and says, "The loo is on the left." The programmer nods and walks into the wall.';
  }

  if (/(time|date|today)/.test(lower)) {
    return `Right now it's ${new Intl.DateTimeFormat('en', {
      dateStyle: 'full',
      timeStyle: 'short'
    }).format(new Date())}. What are you planning?`;
  }

  if (/(weather|forecast|temperature outside)/.test(lower)) {
    return "I can't pull live weather from here. Tell me the city and what you're planning, and I can still help you think through the day.";
  }

  if (category === 'professional') {
    return `Let's frame "${short}" as a decision. First, name the objective and the constraint that matters most. Then lay out two or three options and the trade-off for each. If you share the context, I can help you turn that into a short plan.`;
  }

  if (category === 'creative') {
    return `There's a scene hiding inside "${short}". Start with the detail that feels most specific, the one image or phrase you can't shake, and build outward from there. What does it look like before anyone explains it?`;
  }

  return `"${short}" is worth unpacking. I'd start by separating what you know from what you're assuming, then test the smallest version of the idea. What outcome would make this a win for you?`;
}

module.exports = { generateReply };
