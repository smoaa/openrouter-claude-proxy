# Claude Format Proxy

将 OpenAI 格式 API 转换为 Claude Messages API 格式，供 Claude Code 使用。

## 配置

编辑 `proxy.js`:
```javascript
const API_KEY = 'your-api-key';
const API_URL = 'https://your-api.com/v1/chat/completions';
const DEFAULT_MODEL = 'your-model';
```

## 使用

```bash
npm install
npm start
```

配置 Claude Code:
```bash
export ANTHROPIC_BASE_URL='http://localhost:3000'
export ANTHROPIC_AUTH_TOKEN='any-value'
claude
```

## 当前配置

- API: `https://ph8.co/v1/chat/completions`
- Model: `lm-free` (google/gemma-3n-e2b-it:free)
