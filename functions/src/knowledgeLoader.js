/**
 * Knowledge base loader - parses markdown files with frontmatter
 */
const fs = require('fs');
const path = require('path');

// Cache knowledge base in memory
let knowledgeCache = null;
let setupGuideCache = null;

/**
 * Parse frontmatter from markdown content
 * @param {string} content - Markdown file content
 * @returns {{frontmatter: Object, body: string}}
 */
function parseFrontmatter(content) {
  const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/;
  const match = content.match(frontmatterRegex);
  
  if (!match) {
    return { frontmatter: {}, body: content };
  }
  
  const frontmatterText = match[1];
  const body = match[2].trim();
  
  // Parse simple key: value pairs
  const frontmatter = {};
  frontmatterText.split('\n').forEach(line => {
    const colonIndex = line.indexOf(':');
    if (colonIndex > 0) {
      const key = line.substring(0, colonIndex).trim();
      let value = line.substring(colonIndex + 1).trim();
      
      // Try to parse arrays
      if (value.startsWith('[') && value.endsWith(']')) {
        try {
          value = JSON.parse(value.replace(/'/g, '"'));
        } catch (e) {
          // Keep as string if parsing fails
        }
      }
      
      frontmatter[key] = value;
    }
  });
  
  return { frontmatter, body };
}

/**
 * Convert markdown article to LLM-friendly format
 * @param {Object} article - Parsed article with frontmatter and body
 * @returns {string}
 */
function formatForLLM(article) {
  const { frontmatter, body } = article;
  let formatted = '';
  
  if (frontmatter.title) {
    formatted += `**${frontmatter.title}**\n`;
  }
  
  if (frontmatter.category) {
    formatted += `Category: ${frontmatter.category}\n`;
  }
  
  if (frontmatter.tags && Array.isArray(frontmatter.tags)) {
    formatted += `Tags: ${frontmatter.tags.join(', ')}\n`;
  }
  
  if (frontmatter.keywords && Array.isArray(frontmatter.keywords)) {
    formatted += `Keywords: ${frontmatter.keywords.join(', ')}\n`;
  }
  
  formatted += `\n${body}\n`;
  
  return formatted;
}

/**
 * Load all knowledge base articles
 * @returns {Array<{frontmatter: Object, body: string, formatted: string}>}
 */
function loadKnowledgeBase() {
  if (knowledgeCache) {
    return knowledgeCache;
  }
  
  const knowledgeDir = path.join(__dirname, '..', '..', 'knowledge');
  const articles = [];
  
  try {
    if (!fs.existsSync(knowledgeDir)) {
      console.warn('Knowledge directory not found:', knowledgeDir);
      return [];
    }
    
    const files = fs.readdirSync(knowledgeDir);
    
    files.forEach(file => {
      if (file.endsWith('.md') && !file.startsWith('_')) {
        const filePath = path.join(knowledgeDir, file);
        const content = fs.readFileSync(filePath, 'utf-8');
        const { frontmatter, body } = parseFrontmatter(content);
        
        articles.push({
          frontmatter,
          body,
          formatted: formatForLLM({ frontmatter, body }),
          filename: file
        });
      }
    });
    
    console.log(`Loaded ${articles.length} knowledge base articles`);
    knowledgeCache = articles;
    return articles;
  } catch (error) {
    console.error('Error loading knowledge base:', error);
    return [];
  }
}

/**
 * Load setup guide
 * @returns {string}
 */
function loadSetupGuide() {
  if (setupGuideCache) {
    return setupGuideCache;
  }
  
  const setupGuidePath = path.join(__dirname, '..', '..', 'esp32', 'AP_ONBOARDING_SETUP.md');
  
  try {
    if (!fs.existsSync(setupGuidePath)) {
      console.warn('Setup guide not found:', setupGuidePath);
      return '';
    }
    
    const content = fs.readFileSync(setupGuidePath, 'utf-8');
    setupGuideCache = content;
    return content;
  } catch (error) {
    console.error('Error loading setup guide:', error);
    return '';
  }
}

/**
 * Find relevant knowledge articles based on query
 * Simple keyword matching (can be improved with embeddings in v2)
 * @param {string} query - User query
 * @param {Array} articles - All knowledge articles
 * @returns {Array} - Relevant articles
 */
function findRelevantArticles(query, articles) {
  const queryLower = query.toLowerCase();
  const keywords = queryLower.split(/\s+/).filter(word => word.length > 3);
  
  const scored = articles.map(article => {
    let score = 0;
    const text = (article.frontmatter.title + ' ' + 
                  (article.frontmatter.keywords?.join(' ') || '') + ' ' + 
                  (article.frontmatter.tags?.join(' ') || '') + ' ' + 
                  article.body).toLowerCase();
    
    keywords.forEach(keyword => {
      if (text.includes(keyword)) {
        score += 1;
        // Bonus for title match
        if (article.frontmatter.title?.toLowerCase().includes(keyword)) {
          score += 2;
        }
      }
    });
    
    return { article, score };
  });
  
  // Return top 3 most relevant articles
  return scored
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(item => item.article);
}

/**
 * Build system prompt with setup guide and relevant knowledge
 * @param {string} userMessage - The user's query
 * @returns {string}
 */
function buildSystemPrompt(userMessage) {
  const setupGuide = loadSetupGuide();
  const articles = loadKnowledgeBase();
  const relevantArticles = findRelevantArticles(userMessage, articles);
  
  let prompt = `You are Pulsr Support, an AI assistant helping users set up and troubleshoot their Pulsr universal remote device.

## Setup Guide

${setupGuide}
`;

  if (relevantArticles.length > 0) {
    prompt += `\n## Relevant Knowledge Base Articles\n\n`;
    relevantArticles.forEach((article, index) => {
      prompt += `### Article ${index + 1}\n${article.formatted}\n\n`;
    });
  }

  prompt += `## Response Guidelines

- Be concise and actionable (2-4 paragraphs max)
- Reference specific steps from the setup guide when relevant
- Format commands and code clearly using markdown
- If you're unsure about something, say so and suggest the user check the documentation or contact support
- Focus on the user's immediate question
- Use a helpful, friendly tone

If the user asks about something not covered in the setup guide or knowledge base, provide general troubleshooting advice based on your knowledge of ESP32, Firebase, and IR remote systems, but make it clear when you're providing general advice vs. specific Pulsr instructions.`;

  return prompt;
}

module.exports = {
  loadKnowledgeBase,
  loadSetupGuide,
  findRelevantArticles,
  buildSystemPrompt
};
