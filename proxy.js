/**
 * OpenRouter → Claude Format Proxy Server
 * 
 * 将 OpenRouter 的 OpenAI 格式 API 转换为 Claude 格式
 * 供 Claude Code 使用
 * 
 * 运行方式:
 *   node proxy.js
 * 
 * 然后配置 Claude Code:
 *   export ANTHROPIC_BASE_URL='http://localhost:3000'
 *   export ANTHROPIC_AUTH_TOKEN='any-value'
 *   claude
 */

const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = 3000;

const OPENROUTER_API_KEY = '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';
const DEFAULT_MODEL = 'stepfun/step-3.5-flash:free';

app.use(cors());
app.use(express.json());

// OpenAI → Claude 格式转换
function convertToClaude(openAIMessages) {
  const claudeMessages = [];
  
  for (const msg of openAIMessages) {
    if (msg.role === 'system') {
      // System 消息转换为 user 消息
      claudeMessages.push({
        role: 'user',
        content: `[System Instructions]\n${msg.content}`
      });
      claudeMessages.push({
        role: 'assistant', 
        content: 'Understood.'
      });
    } else if (msg.role === 'tool') {
      claudeMessages.push({
        role: 'user',
        content: [{
          type: 'tool_result',
          tool_use_id: msg.tool_call_id,
          content: msg.content
        }]
      });
    } else if (msg.role === 'assistant' && msg.tool_calls) {
      // 处理 tool_calls
      const content = msg.content || '';
      const toolUses = msg.tool_calls.map((call, i) => ({
        type: 'tool_use',
        id: call.id,
        name: call.function.name,
        input: JSON.parse(call.function.arguments)
      }));
      claudeMessages.push({
        role: 'assistant',
        content: content ? [{ type: 'text', text: content }, ...toolUses] : toolUses
      });
    } else {
      claudeMessages.push({
        role: msg.role === 'developer' ? 'user' : msg.role,
        content: msg.content
      });
    }
  }
  
  return claudeMessages;
}

// Claude → OpenAI 格式转换
function convertToOpenAI(claudeResponse) {
  if (!claudeResponse) return { role: 'assistant', content: '' };
  
  let text = '';
  let toolCalls = [];
  
  if (typeof claudeResponse === 'string') {
    text = claudeResponse;
  } else if (Array.isArray(claudeResponse)) {
    for (const block of claudeResponse) {
      if (block.type === 'text') text += block.text;
      if (block.type === 'tool_use') {
        toolCalls.push({
          id: block.id,
          type: 'function',
          function: {
            name: block.name,
            arguments: JSON.stringify(block.input)
          }
        });
      }
    }
  }
  
  const result = { role: 'assistant', content: text };
  if (toolCalls.length > 0) {
    result.tool_calls = toolCalls;
  }
  return result;
}

// Anthropic /v1/messages 端点
app.post('/v1/messages', async (req, res) => {
  try {
    const { model, max_tokens, messages, stream } = req.body;
    
    // 转换为 OpenAI 格式
    const openAIMessages = convertToClaude(messages);
    
    // 调用 OpenRouter
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: model || DEFAULT_MODEL,
        messages: openAIMessages,
        max_tokens: max_tokens || 1024,
        stream: stream || false
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:3000',
          'X-Title': 'OpenRouter Claude Proxy'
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
  console.log(`\n========================================`);
  console.log(`  OpenRouter → Claude Proxy Server`);
  console.log(`========================================`);
  console.log(`\n  Local:   http://localhost:${PORT}`);
  console.log(`  Model:   ${DEFAULT_MODEL}`);
  console.log(`\n  Claude Code 配置:`);
  console.log(`  export ANTHROPIC_BASE_URL='http://localhost:${PORT}'`);
  console.log(`  export ANTHROPIC_AUTH_TOKEN='any-value'`);
  console.log(`  claude`);
  console.log(`\n========================================\n`);
});
