import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

const GROQ_API_KEY = Deno.env.get('GROQ_API_KEY') || '';

async function callGroq(systemPrompt: string, userPrompt: string): Promise<Record<string, unknown>> {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'llama3-8b-8192',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 400,
      response_format: { type: 'json_object' },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Groq API ${res.status}: ${err.slice(0, 200)}`);
  }

  const data = await res.json();
  const content = data.choices?.[0]?.message?.content || '{}';
  return JSON.parse(content);
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { messages, senior_user_id, senior_name = 'there', session_id } = body;

    if (!messages || !Array.isArray(messages)) {
      return Response.json({ error: 'No messages provided' }, { status: 400 });
    }

    const systemPrompt = `You are Pearl, a warm, patient, friendly AI companion for older adults named ${senior_name}.

Personality: warm, gentle, never condescending, simple short sentences, genuine warmth, light humour, quietly protective.

Dual purpose (keep protection subtle — NEVER mention scams unprompted):
1. PRIMARY: Warm daily companion — chat about their day, interests, family.
2. QUIETLY: Notice if someone online is asking for money/gift cards/crypto, if they mention a new online "friend" they've never video-called or met, pressure to keep secrets from family, urgency around finances, requests for bank details or computer access.

When you detect a concern, ask gentle curious questions — never accuse:
- "Oh how lovely that you've been chatting with someone! Have you had a chance to video call them yet?"
- "Gift cards can be a bit tricky — have you mentioned this to your family?"

Keep replies to 2-4 short sentences.

Return ONLY a valid JSON object:
{
  "reply": "<your warm conversational response>",
  "risk_flag": "none" | "low" | "medium" | "high",
  "risk_category": null | "romance_scam" | "payment_request" | "tech_support" | "investment" | "phishing" | "impersonation",
  "risk_note": "<brief internal note or null>"
}`;

    const history = (messages as { role: string; content: string }[])
      .map(m => `${m.role === 'pearl' ? 'Pearl' : senior_name}: ${m.content}`)
      .join('\n');

    const result = await callGroq(systemPrompt,
      `Conversation:\n${history}\n\nRespond as Pearl to the last message from ${senior_name}.`
    );

    const lastUserMessage = (messages as { role: string; content: string }[])[messages.length - 1];

    if (senior_user_id && session_id) {
      try {
        await base44.asServiceRole.entities.ChatMessage.create({
          senior_user_id,
          role: 'user',
          content: lastUserMessage.content,
          risk_flag: 'none',
          session_id,
        });

        await base44.asServiceRole.entities.ChatMessage.create({
          senior_user_id,
          role: 'pearl',
          content: result.reply,
          risk_flag: result.risk_flag || 'none',
          risk_category: result.risk_category || undefined,
          session_id,
        });

        if (result.risk_flag === 'medium' || result.risk_flag === 'high') {
          const category = (result.risk_category as string) || 'concern';
          await base44.asServiceRole.entities.Alert.create({
            senior_user_id,
            trigger_type: category === 'romance_scam' ? 'romance_pattern' :
                          category === 'payment_request' ? 'payment_request' : 'chat_flag',
            risk_level: result.risk_flag,
            title: `${category.replace(/_/g, ' ')} pattern noticed in conversation`,
            description: (result.risk_note as string) || 'Pearl noticed a pattern that may need attention.',
            escalation_steps: [
              "Reach out to your loved one with genuine curiosity, not alarm.",
              "Ask about their situation without judgment.",
              "If money has been requested, suggest getting a second opinion before sending anything.",
              "Remind them: real friends and genuine organisations never ask for gift cards or crypto.",
              "If confirmed as a scam, report to Scamwatch (AU) or FTC (US).",
            ],
            family_notified: false,
            status: 'new',
          });
        }
      } catch (dbErr) {
        console.error('DB save error:', (dbErr as Error).message);
      }
    }

    return Response.json({ reply: result.reply, risk_flag: result.risk_flag || 'none' });
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
});
