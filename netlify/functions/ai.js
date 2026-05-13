// netlify/functions/ai.js
// Serverless proxy — keeps your Anthropic API key server-side.
// Deploy by pushing this repo to Netlify and setting ANTHROPIC_API_KEY
// in Site Settings → Environment Variables.

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return { statusCode: 500, body: JSON.stringify({ error: 'ANTHROPIC_API_KEY not set in environment variables.' }) };
  }

  let body;
  try {
    body = JSON.parse(event.body);
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid JSON body.' }) };
  }

  const { question, context } = body;
  if (!question || !context) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Missing question or context.' }) };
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
      return {
        statusCode: response.status,
        body: JSON.stringify({ error: data.error?.message || 'Anthropic API error.' }),
      };
    }

    const answer = data.content?.[0]?.text || 'No answer returned.';
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answer }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to contact Anthropic: ' + err.message }),
    };
  }
};
