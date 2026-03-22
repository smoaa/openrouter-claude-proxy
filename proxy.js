const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = 3000;

const API_KEY = 'sk-3533e63f08fd42278e562dcb3785c1e4';
const API_URL = 'https://ph8.co/v1/chat/completions';
const DEFAULT_MODEL = 'qwen3-235b-a22b-2507';

app.use(cors());
app.use(express.json());

app.post('/v1/messages', async (req, res) => {
  try {
    const { model, max_tokens, messages, stream } = req.body;
    
    const response = await axios.post(API_URL, {
      model: model || DEFAULT_MODEL,
      messages: messages,
      max_tokens: max_tokens || 1024,
      stream: stream || false
    }, {
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      }
    });
    
    const openAIResponse = response.data.choices?.[0]?.message;
    const claudeContent = [];
    
    if (openAIResponse?.content) {
      claudeContent.push({ type: 'text', text: openAIResponse.content });
    }
    
    res.json({
      type: 'message',
      role: 'assistant',
      content: claudeContent.length > 0 ? claudeContent : [{ type: 'text', text: '' }],
      id: response.data.id,
      model: model || DEFAULT_MODEL,
      stop_reason: response.data.choices?.[0]?.finish_reason || 'end_turn',
      usage: {
        input_tokens: response.data.usage?.prompt_tokens || 0,
        output_tokens: response.data.usage?.completion_tokens || 0
      }
    });
    
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
    res.status(500).json({
      error: { type: 'api_error', message: error.response?.data?.error?.message || error.message }
    });
  }
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`========================================`);
  console.log(`  Claude Format Proxy (qwen3-235b)`);
  console.log(`========================================`);
  console.log(`  Model: ${DEFAULT_MODEL}`);
  console.log(`  Local: http://localhost:${PORT}`);
  console.log(`  Claude Code:`);
  console.log(`  export ANTHROPIC_BASE_URL='http://localhost:${PORT}'`);
  console.log(`  export ANTHROPIC_AUTH_TOKEN='any-value'`);
  console.log(`========================================`);
});
