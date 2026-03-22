/**
 * OpenRouter / ph8.co → Claude Format Proxy Server
 * 
 * 将 OpenAI 格式 API 转换为 Claude 格式
 * 供 Claude Code 使用
 */

const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = 3000;

// 配置
const API_KEY = 'sk-3533e63f08fd42278e562dcb3785c1e4';
const API_URL = 'https://ph8.co/v1/chat/completions';
const DEFAULT_MODEL = 'lm-free';

app.use(cors());
app.use(express.json());

// Anthropic /v1/messages 端点
app.post('/v1/messages', async (req, res) => {
  try {
    const { model, max_tokens, messages, stream } = req.body;
    
    // 调用 API
    const response = await axios.post(
      API_URL,
      {
        model: model || DEFAULT_MODEL,
        messages: messages,
        max_tokens: max_tokens || 1024,
        stream: stream || false
      },
      {
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    const openAIResponse = response.data.choices?.[0]?.message;
    const claudeContent = [];
    
    if (openAIResponse?.content) {
      claudeContent.push({ type: 'text', text: openAIResponse.content });
    }
    
    if (openAIResponse?.tool_calls) {
      for (const call of openAIResponse.tool_calls) {
        claudeContent.push({
          type: 'tool_use',
          id: call.id,
          name: call.function.name,
          input: JSON.parse(call.function.arguments)
        });
      }
    }
    
    res.json({
      type: 'message',
      role: 'assistant',
      content: claudeContent.length > 0 ? claudeContent : [{ type: 'text', text: '' }],
      id: response.data.id,
      model: model || DEFAULT_MODEL,
      stop_reason: response.data.choices?.[0]?.finish_reason || 'end_turn',
      stop_sequence: null,
      usage: {
        input_tokens: response.data.usage?.prompt_tokens || 0,
        output_tokens: response.data.usage?.completion_tokens || 0
      }
    });
    
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
    res.status(500).json({
      error: {
        type: 'api_error',
        message: error.response?.data?.error?.message || error.message
      }
    });
  }
});

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`========================================`);
  console.log(`  Claude Format Proxy Server`);
  console.log(`========================================`);
  console.log(`  API:    ${API_URL}`);
  console.log(`  Model:  ${DEFAULT_MODEL}`);
  console.log(`  Local:  http://localhost:${PORT}`);
  console.log(``);
  console.log(`  Claude Code 配置:`);
  console.log(`  export ANTHROPIC_BASE_URL='http://localhost:${PORT}'`);
  console.log(`  export ANTHROPIC_AUTH_TOKEN='any-value'`);
  console.log(`  claude`);
  console.log(`========================================`);
});
