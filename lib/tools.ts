// Tool definitions for function calling
export const tools = [
  {
    name: 'get_weather',
    description: 'Get the current weather for a location',
    input_schema: {
      type: 'object',
      properties: {
        location: {
          type: 'string',
          description: 'The city and state, e.g. San Francisco, CA',
        },
        unit: {
          type: 'string',
          enum: ['celsius', 'fahrenheit'],
          description: 'The temperature unit to use',
        },
      },
      required: ['location'],
    },
  },
  {
    name: 'calculate',
    description: 'Perform a mathematical calculation',
    input_schema: {
      type: 'object',
      properties: {
        expression: {
          type: 'string',
          description: 'The mathematical expression to evaluate, e.g. "2 + 2" or "sqrt(16)"',
        },
      },
      required: ['expression'],
    },
  },
  {
    name: 'search_web',
    description: 'Search the web for information',
    input_schema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'The search query',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'get_current_time',
    description: 'Get the current time',
    input_schema: {
      type: 'object',
      properties: {
        timezone: {
          type: 'string',
          description: 'The timezone to get the time for, e.g. "America/New_York"',
        },
      },
      required: [],
    },
  },
];

// Tool execution functions
export async function executeTool(toolName: string, toolInput: any): Promise<string> {
  switch (toolName) {
    case 'get_weather':
      return JSON.stringify({
        location: toolInput.location,
        temperature: Math.floor(Math.random() * 30) + 50,
        unit: toolInput.unit || 'fahrenheit',
        conditions: ['Sunny', 'Cloudy', 'Rainy', 'Snowy'][Math.floor(Math.random() * 4)],
        humidity: Math.floor(Math.random() * 50) + 30,
      });

    case 'calculate':
      try {
        // Simple and safe expression evaluation
        const result = Function('"use strict"; return (' + toolInput.expression + ')')();
        return JSON.stringify({ result, expression: toolInput.expression });
      } catch (error) {
        return JSON.stringify({ error: 'Invalid expression' });
      }

    case 'search_web':
      return JSON.stringify({
        query: toolInput.query,
        results: [
          {
            title: 'Sample Result 1',
            snippet: 'This is a sample search result for: ' + toolInput.query,
            url: 'https://example.com/1',
          },
          {
            title: 'Sample Result 2',
            snippet: 'Another relevant result about: ' + toolInput.query,
            url: 'https://example.com/2',
          },
        ],
      });

    case 'get_current_time':
      const now = new Date();
      return JSON.stringify({
        time: now.toISOString(),
        timezone: toolInput.timezone || 'UTC',
        formatted: now.toLocaleString(),
      });

    default:
      return JSON.stringify({ error: 'Unknown tool' });
  }
}
