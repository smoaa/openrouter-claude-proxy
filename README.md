# OpenRouter Claude Proxy

将 OpenRouter 的 OpenAI 格式 API 转换为 Claude 格式，供 Claude Code 使用。

## 功能

- 将 OpenAI 格式转换为 Claude Messages API 格式
- 支持 Claude Code 的所有模型选择
- 简单的本地代理服务器

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置 API Key

编辑 `proxy.js`，修改：

```javascript
const OPENROUTER_API_KEY = 'your-openrouter-api-key';
const DEFAULT_MODEL = 'stepfun/step-3.5-flash:free';  // 或其他模型
```

### 3. 启动代理

```bash
npm start
```

### 4. 配置 Claude Code

```bash
export ANTHROPIC_BASE_URL='http://localhost:3000'
export ANTHROPIC_AUTH_TOKEN='any-value'
claude
```

## 使用方法

### 直接调用 API

```javascript
const { chat } = require('./index.js');

async function main() {
  const result = await chat([
    { role: 'system', content: 'You are helpful.' },
    { role: 'user', content: 'Hello!' }
  ], 'stepfun/step-3.5-flash:free');
  
  console.log(result);
}

main();
```

## 免费模型推荐

| 模型 | 描述 |
|------|------|
| `stepfun/step-3.5-flash:free` | StepFun 免费模型 |
| `meta-llama/llama-3.2-3b-instruct:free` | Llama 免费模型 |
| `google/gemma-2-9b-it:free` | Gemma 免费模型 |

## 故障排除

### 429 Rate Limited
免费模型有速率限制。稍等几分钟后再试，或使用付费模型。

### Connection Refused
确保代理服务器正在运行：`npm start`
