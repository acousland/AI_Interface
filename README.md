# AI Chat Interface

A powerful, full-featured AI chat interface clone inspired by Claude.ai, built with Next.js, TypeScript, and supporting multiple AI providers.

## Features

- 🤖 **Multiple AI Providers**: Support for Anthropic Claude and OpenAI GPT models
- 💬 **Multi-Session Management**: Create and manage multiple conversation threads
- 🛠️ **Tool Use/Function Calling**: Built-in support for AI tool usage with example tools:
  - Weather lookup
  - Calculator
  - Web search
  - Current time
- ⚙️ **Configurable Settings**: Choose your preferred AI provider and model
- 🎨 **Modern UI**: Clean, responsive interface similar to Claude.ai
- 📝 **Markdown Support**: Full markdown rendering with syntax highlighting
- 💾 **Persistent Storage**: SQLite database for conversation history
- 🔄 **Real-time Responses**: Seamless chat experience with loading states

## Screenshots

### Chat Interface
The main chat interface supports markdown, code highlighting, and tool usage visualization.

### Settings Page
Configure your preferred AI provider and model from the settings page.

### Multiple Conversations
Manage multiple conversation threads from the sidebar.

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Backend**: Next.js API Routes
- **Database**: SQLite with better-sqlite3
- **AI SDKs**:
  - @anthropic-ai/sdk for Claude
  - openai for GPT models
- **UI**: React Markdown, React Syntax Highlighter

## Getting Started

### Prerequisites

- Node.js 18+ installed
- API keys for at least one AI provider:
  - Anthropic API key (for Claude)
  - OpenAI API key (for GPT)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd AI_Interface
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**

   Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your API keys:
   ```env
   ANTHROPIC_API_KEY=your_anthropic_api_key_here
   OPENAI_API_KEY=your_openai_api_key_here
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**

   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

### Creating a New Conversation

1. Click the "+ New Chat" button in the sidebar
2. Start typing your message in the input box
3. Press Enter or click Send

### Switching Between Conversations

- Click on any conversation in the sidebar to switch to it
- The active conversation is highlighted

### Deleting a Conversation

- Click the × button next to the conversation in the sidebar
- Confirm the deletion

### Changing AI Provider/Model

1. Click "⚙️ Settings" in the sidebar
2. Select your preferred AI provider (Anthropic or OpenAI)
3. Choose the model you want to use
4. Click "Save Settings"

### Using Tools

Simply ask the AI to perform actions that match the available tools:
- "What's the weather in San Francisco?"
- "Calculate 15 * 23 + 7"
- "What time is it?"
- "Search for information about..."

The AI will automatically use the appropriate tools and display the results.

## Project Structure

```
AI_Interface/
├── app/
│   ├── api/              # API routes
│   │   ├── chat/        # Chat endpoint
│   │   ├── conversations/ # Conversation CRUD
│   │   └── settings/    # Settings management
│   ├── chat/[id]/       # Chat page
│   ├── settings/        # Settings page
│   ├── globals.css      # Global styles
│   ├── layout.tsx       # Root layout
│   └── page.tsx         # Home page
├── components/
│   ├── ChatInterface.tsx # Main chat component
│   └── Sidebar.tsx      # Sidebar with conversations
├── lib/
│   ├── ai-provider.ts   # AI provider integration
│   ├── database.ts      # SQLite database layer
│   └── tools.ts         # Tool definitions and execution
├── package.json
├── tsconfig.json
└── next.config.js
```

## Available Tools

The application includes several example tools that the AI can use:

1. **get_weather**: Get current weather for a location
2. **calculate**: Perform mathematical calculations
3. **search_web**: Search the web (mock implementation)
4. **get_current_time**: Get the current time in any timezone

You can easily add more tools by editing `lib/tools.ts`.

## Adding Custom Tools

To add a new tool:

1. Add the tool definition to the `tools` array in `lib/tools.ts`
2. Implement the tool execution logic in the `executeTool` function
3. The AI will automatically be able to use your new tool!

Example:
```typescript
{
  name: 'my_custom_tool',
  description: 'Description of what your tool does',
  input_schema: {
    type: 'object',
    properties: {
      param1: {
        type: 'string',
        description: 'Description of parameter',
      },
    },
    required: ['param1'],
  },
}
```

## Building for Production

```bash
npm run build
npm start
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `ANTHROPIC_API_KEY` | Your Anthropic API key for Claude | For Claude support |
| `OPENAI_API_KEY` | Your OpenAI API key for GPT | For GPT support |

## Troubleshooting

### Database Issues

If you encounter database issues, delete the `conversations.db` file and restart the server. A new database will be created automatically.

### API Key Errors

Make sure your `.env` file is in the root directory and contains valid API keys. Restart the server after adding or updating API keys.

### Build Errors

If you encounter build errors with better-sqlite3, try:
```bash
npm rebuild better-sqlite3
```

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Acknowledgments

- Inspired by [Claude.ai](https://claude.ai)
- Built with [Next.js](https://nextjs.org/)
- AI powered by [Anthropic](https://www.anthropic.com/) and [OpenAI](https://openai.com/)
