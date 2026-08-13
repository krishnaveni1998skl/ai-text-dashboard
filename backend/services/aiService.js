const Groq = require("groq-sdk");

const client = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// ======================================================
// 1. SUMMARIZE
// ======================================================

async function summarizeText(text) {
  const response = await client.chat.completions.create({
    model: "openai/gpt-oss-20b",

    messages: [
      {
        role: "system",
        content: `
You are an AI text analysis assistant.

Summarize the user's text in one short,
clear and simple sentence.

Do not add extra information.
Do not give medical advice.
`,
      },
      {
        role: "user",
        content: text,
      },
    ],
  });

  return {
    summary: response.choices[0].message.content.trim(),
  };
}

// ======================================================
// 2. CLASSIFY
// ======================================================

async function classifyText(text) {
  const response = await client.chat.completions.create({
    model: "openai/gpt-oss-20b",

    messages: [
      {
        role: "system",
        content: `
You are an AI text classification assistant for a
text-analysis demonstration.

Analyze the user's text and identify:

1. category
2. priority
3. confidence


========================
PRIORITY RULES
========================

HIGH PRIORITY:

Use "high" when the text describes:

- chest pain
- severe breathing difficulty
- unconsciousness
- severe bleeding
- severe or life-threatening symptoms
- serious emergency conditions
- clearly dangerous conditions
- serious conditions that require urgent attention

FEVER RULE:

- Fever for 1 to 3 days -> low
- Fever for 4 to 6 days -> medium
- Fever for 7 or more days -> high

MEDIUM PRIORITY:

Use "medium" when:

- The problem needs medical attention
- The symptom is persistent
- The problem is more than a mild or routine issue
- The condition does not appear to be an immediate emergency

LOW PRIORITY:

Use "low" when:

- The symptom is mild
- The problem is minor
- The condition is routine
- The symptom is short-duration and not severe

IMPORTANT:

If the text clearly describes a serious,
dangerous, emergency, or life-threatening condition,
choose "high" priority.

Priority must be exactly one of:

high
medium
low

Confidence must be a number between 0 and 1.

Do not give medical advice.
Only classify the provided text.
`,
      },
      {
        role: "user",
        content: text,
      },
    ],

    response_format: {
      type: "json_schema",
      json_schema: {
        name: "text_classification",

        strict: true,

        schema: {
          type: "object",

          properties: {
            category: {
              type: "string",
            },

            priority: {
              type: "string",
              enum: ["high", "medium", "low"],
            },

            confidence: {
              type: "number",
              minimum: 0,
              maximum: 1,
            },
          },

          required: ["category", "priority", "confidence"],

          additionalProperties: false,
        },
      },
    },
  });

  return JSON.parse(response.choices[0].message.content);
}

// ======================================================
// 3. EXTRACT
// ======================================================

async function extractText(text) {
  const response = await client.chat.completions.create({
    model: "openai/gpt-oss-20b",

    messages: [
      {
        role: "system",
        content: `
You are an AI information extraction assistant.

Extract the following information from the user's text:

- condition
- duration
- subject

If any information is not available,
return an empty string.

Do not add information that is not present
in the user's text.
`,
      },
      {
        role: "user",
        content: text,
      },
    ],

    response_format: {
      type: "json_schema",
      json_schema: {
        name: "text_extraction",

        strict: true,

        schema: {
          type: "object",

          properties: {
            condition: {
              type: "string",
            },

            duration: {
              type: "string",
            },

            subject: {
              type: "string",
            },
          },

          required: ["condition", "duration", "subject"],

          additionalProperties: false,
        },
      },
    },
  });

  return JSON.parse(response.choices[0].message.content);
}

// ======================================================
// EXPORT ALL FUNCTIONS
// ======================================================

module.exports = {
  summarizeText,
  classifyText,
  extractText,
};
