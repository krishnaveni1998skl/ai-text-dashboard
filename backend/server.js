const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { summarizeText, classifyText, extractText } = require("./services/aiService");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "AI Text Dashboard Backend is running",
  });
});

app.post("/api/summarize", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim() === "") {
      return res.status(400).json({
        error: "Text is required",
      });
    }

    const result = await summarizeText(text);

    res.status(200).json(result);
  } catch (error) {
    console.error("Summarize error:", error);

    res.status(500).json({
      error: "Failed to summarize text",
    });
  }
});

app.post("/api/classify", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim() === "") {
      return res.status(400).json({
        error: "Text is required",
      });
    }

    const result = await classifyText(text);

    res.status(200).json(result);
  } catch (error) {
    console.error("Classify error:", error);

    res.status(500).json({
      error: "Failed to classify text",
    });
  }
});

app.post("/api/extract", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim() === "") {
      return res.status(400).json({
        error: "Text is required",
      });
    }

    const result = await extractText(text);

    res.status(200).json(result);
  } catch (error) {
    console.error("Extract error:", error);

    res.status(500).json({
      error: "Failed to extract information",
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
