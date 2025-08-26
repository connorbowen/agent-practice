/**
 * Basic Mastra Agent Example
 * 
 * This example demonstrates the fundamental concepts of Mastra agents:
 * - Agent definition and tools
 * - Basic text processing capabilities
 * - Simple reasoning and decision making
 */

// Import Mastra core components from proper submodules
const { Agent } = require('@mastra/core/agent');
const { createTool } = require('@mastra/core/tools');
const { openai } = require('@ai-sdk/openai');

// Define a basic tool for text processing using the current API
const textProcessingTool = createTool({
  id: 'text-processing',
  description: 'Process and analyze text content',
  inputSchema: {
    type: 'object',
    properties: {
      text: { type: 'string', description: 'The text to process' },
      operation: { 
        type: 'string', 
        enum: ['analyze', 'summarize'],
        description: 'The operation to perform on the text'
      }
    },
    required: ['text', 'operation']
  },
  execute: async ({ input }) => {
    const { text, operation } = input;
    
    switch (operation) {
      case 'analyze':
        return {
          wordCount: text.split(/\s+/).length,
          charCount: text.length,
          sentiment: analyzeSentiment(text)
        };
      case 'summarize':
        return summarizeText(text);
      default:
        throw new Error(`Unknown operation: ${operation}`);
    }
  }
});

function analyzeSentiment(text) {
  const positiveWords = ['good', 'great', 'excellent', 'amazing', 'wonderful'];
  const negativeWords = ['bad', 'terrible', 'awful', 'horrible', 'disappointing'];
  
  const words = text.toLowerCase().split(/\s+/);
  let positiveCount = 0;
  let negativeCount = 0;
  
  words.forEach(word => {
    if (positiveWords.includes(word)) positiveCount++;
    if (negativeWords.includes(word)) negativeCount++;
  });
  
  if (positiveCount > negativeCount) return 'positive';
  if (negativeCount > positiveCount) return 'negative';
  return 'neutral';
}

function summarizeText(text) {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const words = text.split(/\s+/);
  
  return {
    sentenceCount: sentences.length,
    averageSentenceLength: Math.round(words.length / sentences.length),
    keyTopics: extractKeyTopics(text)
  };
}

function extractKeyTopics(text) {
  // Simple keyword extraction (in practice, you'd use more sophisticated NLP)
  const commonWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
  const words = text.toLowerCase().split(/\s+/);
  const wordFreq = {};
  
  words.forEach(word => {
    const cleanWord = word.replace(/[^\w]/g, '');
    if (cleanWord.length > 3 && !commonWords.includes(cleanWord)) {
      wordFreq[cleanWord] = (wordFreq[cleanWord] || 0) + 1;
    }
  });
  
  return Object.entries(wordFreq)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([word]) => word);
}

// Define our basic agent
class BasicTextAgent extends Agent {
  constructor() {
    super({
      name: 'basic-text-agent',
      instructions: 'You are a helpful text analysis agent that can analyze and summarize text content.',
      model: openai('gpt-4o-mini'),
      tools: [textProcessingTool]
    });
  }

  async initialize() {
    console.log(`🤖 ${this.name} initialized successfully`);
    console.log(`📋 Agent initialized with text processing capabilities`);
  }

  async processRequest(request) {
    console.log(`📥 Processing request: ${request.type}`);
    
    try {
      const messages = [
        {
          role: 'user',
          content: `Please ${request.type} the following text: "${request.text}"`
        }
      ];

      const result = await this.generateVNext(messages);
      return result.text;
    } catch (error) {
      console.error(`❌ Error processing request: ${error.message}`);
      throw error;
    }
  }
}

// Main execution function
async function main() {
  console.log('🚀 Starting Basic Mastra Agent Example\n');

  try {
    // Create and initialize the agent
    const agent = new BasicTextAgent();
    await agent.initialize();

    // Example text for analysis
    const sampleText = "This is an amazing example of text analysis. The agent is working wonderfully and providing excellent results. We are very happy with the performance.";

    console.log('\n📝 Sample Text:');
    console.log(`"${sampleText}"\n`);

    // Process different types of requests
    console.log('🔍 Analyzing text...');
    const analysisResult = await agent.processRequest({
      type: 'analyze',
      text: sampleText
    });
    console.log('📊 Analysis Results:', analysisResult);

    console.log('\n📋 Summarizing text...');
    const summaryResult = await agent.processRequest({
      type: 'summarize',
      text: sampleText
    });
    console.log('📝 Summary Results:', summaryResult);

    console.log('\n✅ Example completed successfully!');

  } catch (error) {
    console.error('❌ Example failed:', error.message);
    process.exit(1);
  }
}

// Run the example if this file is executed directly
if (require.main === module) {
  main();
}

module.exports = {
  BasicTextAgent,
  textProcessingTool
};
