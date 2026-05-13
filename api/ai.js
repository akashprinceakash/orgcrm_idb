// api/ai.js
// Vercel serverless function — keeps your Anthropic API key server-side.
// Deploy by pushing this repo to Vercel and adding ANTHROPIC_API_KEY
// in Project Settings → Environment Variables.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY not set in environment variables.' });
  }

  const { question, context } = req.body;
  if (!question || !context) {
    return res.status(400).json({ error: 'Missing question or context.' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        system: `You are an AI assistant for an organisation CRM.
You have access to real-time data about attendance, projects, tasks, and leave requests.
Give concise, actionable insights in plain text (no markdown).
Be specific about names and numbers from the provided data.`,
        messages: [
          {
            role: 'user',
            content: `Organisation context:\n${context}\n\nQuestion: ${question}`,
          },
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'Anthropic API error.' });
    }

    const answer = data.content?.[0]?.text || 'No answer returned.';
    return res.status(200).json({ answer });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to contact Anthropic: ' + err.message });
  }
}
