/**
 * OpenRouter API 测试脚本
 * OpenRouter 原生支持 OpenAI 格式，无需转换！
 */

const axios = require('axios');

const API_KEY = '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';

async function chat(messages, model = 'stepfun/step-3.5-flash:free') {
  try {
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      { model, messages, max_tokens: 500 },
      {
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost',
          'X-Title': 'OpenRouter Test'
        }
      }
    );
    return response.data;
  } catch (error) {
    const data = error.response?.data;
    if (data?.error?.message) {
      console.error('API Error:', data.error.message);
      if (data.error.metadata?.raw) {
        console.error('Detail:', data.error.metadata.raw);
      }
    } else {
      console.error('Error:', error.message);
    }
    return null;
  }
}

async function main() {
  console.log('=== OpenRouter API Test ===\n');
  
  const messages = [
    { role: 'system', content: 'You are a helpful assistant.' },
    { role: 'user', content: 'Hello! What is 2+2?' }
  ];
  
  console.log('Sending request...\n');
  
  const result = await chat(messages, 'stepfun/step-3.5-flash:free');
  
  if (result) {
    console.log('Response:');
    console.log(result.choices?.[0]?.message?.content || 'No response');
    console.log('\nFull response:');
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log('\nRequest failed (likely rate-limited)');
    console.log('Free models have rate limits. Try again later or use a paid model.');
  }
}

main();
