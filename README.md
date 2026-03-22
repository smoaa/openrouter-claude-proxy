# Claude Format Proxy

将 OpenAI 格式 API 转换为 Claude Messages API 格式，供 Claude Code 使用。

## 使用

```bash
npm install
npm start
```

Claude Code 配置：
```bash
export ANTHROPIC_BASE_URL='http://localhost:3000'
export ANTHROPIC_AUTH_TOKEN='any-value'
claude
```

## 当前配置

- API: `https://ph8.co/v1/chat/completions`
- Model: `qwen3-235b-a22b-2507` (qwen/qwen3-235b-a22b-07-25)
