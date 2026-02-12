const { onCall } = require("firebase-functions/v2/https");
const axios = require("axios");

// define callable function with secrets
exports.summarizeNote = onCall(
  {
    enforceAppCheck: true,
    secrets: ["OPENAI_API_KEY"]
  },
  async (request, context) => {
    try {
    //   if (!context.auth) throw new Error("User must be logged in");
    data = request.data

    console.log("Data received from client:", data);
    console.log("Type of note:", typeof data.note);
    console.log("Note length:", data.note?.length);

    const note = typeof data.note === "string" ? data.note.trim() : "";
    const mode = typeof data.mode === "string" ? data.mode.trim() : "";


      if (!note || note.length < 5) throw new Error("note is required")
      if (!mode) throw new Error("mode is required")

      const systemPrompt = "You are a note summarizer. Return ONLY valid JSON.";

      const userPrompt = `
Summarize the note in mode: ${mode}
Summarize the following note into JSON:
{
  "tldr": "...",
  "summary": "...",
  "actionItems": ["..."],
  "deadlines": ["..."],
  "tags": ["..."]
}

Note:
<<<
${note}
>>>
`.trim();

      const openAiKey = process.env.OPENAI_API_KEY;

      if (!openAiKey) throw new Error("OpenAI API key not found");

      const response = await axios.post(
        "https://api.openai.com/v1/chat/completions",
        {
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt }
          ]
        },
        {
          headers: {
            Authorization: `Bearer ${openAiKey}`,
            "Content-Type": "application/json"
          }
        }
      );

      return response.data
    } catch (err) {
      console.error("Error in summarizeNote:", err)
      throw err
    }
  }
);