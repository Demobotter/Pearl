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
      temperature: 0.3,
      max_tokens: 600,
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
    const { content, message_type = 'other', senior_user_id } = body;

    if (!content) return Response.json({ error: 'No content provided' }, { status: 400 });

    const systemPrompt = `You are Pearl, a warm and gentle scam-safety advisor helping older adults.
Analyse the provided content and return ONLY a valid JSON object with exactly these fields:
{
  "verdict": "safe" | "caution" | "danger",
  "risk_score": <number 0-100>,
  "summary": "<1-2 warm plain-language sentences explaining your finding>",
  "flagged_signals": ["<signal>", ...],
  "advice": "<one clear friendly recommended action>"
}

Scam patterns to detect: money/gift card/crypto requests, urgency/pressure tactics, secrecy requests ("don't tell family"), romance with strangers never met in person, too-good-to-be-true prizes or investments, tech support asking for remote access, impersonation of government/bank/police, distress/grandparent scams, suspicious links.

Always phrase findings gently. Never say "you're being scammed" — say "Pearl notices this might be..." Frame as guidance, not a guarantee.
Return ONLY valid JSON. No markdown.`;

    const analysis = await callGroq(systemPrompt,
      `Message type: ${message_type}\n\nContent to analyse:\n${content}`
    );

    // Save the check record
    if (senior_user_id) {
      try {
        await base44.asServiceRole.entities.MessageCheck.create({
          senior_user_id,
          message_type,
          submitted_content: content,
          ai_verdict: analysis.verdict,
          risk_score: analysis.risk_score,
          ai_summary: analysis.summary,
          flagged_signals: analysis.flagged_signals || [],
          ai_advice: analysis.advice,
          family_notified: false,
        });

        if (analysis.verdict === 'danger' || (analysis.risk_score as number) >= 70) {
          await base44.asServiceRole.entities.Alert.create({
            senior_user_id,
            trigger_type: 'message_check',
            risk_level: analysis.verdict === 'danger' ? 'high' : 'medium',
            title: `Suspicious ${(message_type as string).replace(/_/g, ' ')} detected`,
            description: analysis.summary,
            escalation_steps: [
              "Call your loved one for a gentle, caring conversation — not an interrogation.",
              "Ask open questions: 'Tell me about this new person you've been chatting with!'",
              "If money has already moved, contact your bank immediately.",
              "Report to Scamwatch (Australia) or the FTC (US) if confirmed.",
              "Don't shame them — victims feel embarrassed. Focus on love, not blame.",
            ],
            family_notified: false,
            status: 'new',
          });
        }
      } catch (dbErr) {
        console.error('DB save error:', (dbErr as Error).message);
      }
    }

    return Response.json(analysis);
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
});
