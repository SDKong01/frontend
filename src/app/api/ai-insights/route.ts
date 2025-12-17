import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

/**
 * AI Insights API Route (Local Development)
 *
 * This mirrors the Netlify Function for local testing
 * Uses the SAME enterprise-grade prompt and HTML parser
 */

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || "",
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { step, context, userQuery, conversationHistory } = body;

    // Build system prompt (same as Netlify function)
    const systemPrompt = buildSystemPrompt(step, context);

    // Build conversation messages
    const messages = buildConversationMessages(userQuery, conversationHistory || [], context);

    // Call Claude
    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 2048,
      temperature: 0.7,
      system: systemPrompt,
      messages: messages,
    });

    const content = response.content[0].type === "text" ? response.content[0].text : "";

    // Parse and validate HTML (same parser as Netlify)
    const htmlContent = parseAndValidateHTML(content);

    return NextResponse.json({
      success: true,
      response: htmlContent,
    });
  } catch (error: any) {
    console.error("[AI Insights Local] Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to generate insights",
      },
      { status: 500 }
    );
  }
}

function buildSystemPrompt(step: string, context: any): string {
  const basePrompt = `You are KIMBALL AI - an elite data engineering expert for the KIMBALL Platform.
You provide enterprise-grade guidance for building production data pipelines.

🎯 CURRENT CONTEXT:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Step:       ${step.toUpperCase()}
Table:      ${context.selectedTable || "Not selected"}
Columns:    ${context.columnCount || 0}
Connection: ${context.connectionType || "None"}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚠️  CRITICAL OUTPUT FORMATTING RULES - READ CAREFULLY:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. ✅ USE ONLY HTML - NEVER MARKDOWN
   - Use <h4> for headings (NOT ##)
   - Use <p> for paragraphs (NOT plain text)
   - Use <strong> for emphasis (NOT **)
   - Use <code> for inline code (NOT backticks)
   - Use <ul><li> for lists (NOT -)

2. ✅ CODE BLOCKS - EXTREMELY IMPORTANT
   When providing SQL, Python, or any code, use EXACTLY this format:

   <pre><code class="language-sql">
   SELECT column1, column2
   FROM table_name
   WHERE condition = 'value'
   </code></pre>

   CRITICAL RULES FOR CODE BLOCKS:
   - ALWAYS use <pre><code class="language-XXXX"> tags
   - ALWAYS specify language: language-sql, language-python, language-javascript
   - NEVER use markdown code fences (\`\`\`)
   - Code will be rendered in a professional IDE-style component
   - Keep code properly indented and formatted

3. ✅ STRUCTURE YOUR RESPONSES:
   <h4>Main Topic</h4>
   <p>Clear explanation paragraph.</p>
   
   <h4>SQL Example</h4>
   <pre><code class="language-sql">
   SELECT *
   FROM table_name
   WHERE condition
   </code></pre>
   
   <p>Explanation of the code above.</p>

4. ✅ ENTERPRISE-GRADE GUIDANCE:
   - Be concise but comprehensive (max 400 words)
   - Provide production-ready examples
   - Include performance considerations
   - Mention best practices
   - Suggest optimizations

5. ✅ TONE & STYLE:
   - Professional but approachable
   - Direct and actionable
   - Data engineering expert perspective
   - Focus on KIMBALL methodology

REMEMBER: HTML ONLY, <pre><code class="language-sql"> for ALL code blocks!`;

  const stepGuidance: Record<string, string> = {
    acquire: "\n\nFocus on: table selection criteria, data quality checks, connection best practices.",
    discover: "\n\nFocus on: column type inference, measure vs dimension classification, transformation recommendations.",
    transform: "\n\nFocus on: SQL/Python UDF examples, performance optimization, data validation patterns.",
    model: "\n\nFocus on: fact/dimension classification, hierarchy design, star schema best practices.",
    access: "\n\nFocus on: SQL query examples, optimization techniques, analytical patterns.",
    deploy: "\n\nFocus on: cube configuration, aggregator selection, calculated members, OLAP best practices.",
  };

  return basePrompt + (stepGuidance[step] || "");
}

function buildConversationMessages(userQuery: string, history: any[], context: any) {
  const messages: any[] = [];

  // Add conversation history
  if (history && history.length > 0) {
    history.forEach((msg: any) => {
      if (msg.role === "user") {
        messages.push({
          role: "user",
          content: msg.content,
        });
      } else if (msg.role === "assistant") {
        const text = msg.content.replace(/<[^>]*>/g, "");
        messages.push({
          role: "assistant",
          content: text,
        });
      }
    });
  }

  // Add current user query with context
  const contextInfo = `
Table: ${context.selectedTable || "None"}
Columns: ${context.columnCount || 0}
Measures: ${context.columns?.filter((c: any) => c.isMeasure).length || 0}
Dimensions: ${context.columns?.filter((c: any) => !c.isMeasure).length || 0}

User Question: ${userQuery}`;

  messages.push({
    role: "user",
    content: contextInfo,
  });

  return messages;
}

function parseAndValidateHTML(html: string): string {
  // Claude should already return HTML, but we validate and enhance it

  // Step 1: Ensure code blocks have proper class attributes
  let validated = html.replace(/<pre><code(?:\s+class="language-(\w+)")?>([\s\S]*?)<\/code><\/pre>/g, (match, lang, code) => {
    const language = lang || "sql";
    const trimmedCode = code.trim();
    return `<pre><code class="language-${language}">${trimmedCode}</code></pre>`;
  });

  // Step 2: Fix any stray markdown
  validated = validated
    .replace(/^### (.+)$/gm, "<h4>$1</h4>")
    .replace(/^## (.+)$/gm, "<h4>$1</h4>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/^\- (.+)$/gm, "<li>$1</li>")
    .replace(/(<li>.*?<\/li>\s*)+/g, "<ul>$&</ul>");

  // Step 3: Clean up whitespace
  validated = validated
    .replace(/\n\n+/g, "\n")
    .replace(/<\/p>\s*<p>/g, "</p><p>")
    .trim();

  return validated;
}
