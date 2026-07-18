// ==========================================================
// ঘরসাজAI ব্যাকএন্ড
// ==========================================================
// এই সার্ভারের কাজ শুধু একটাই: অ্যাপ থেকে আসা রিকোয়েস্ট
// Anthropic API-তে পাঠানো, আর উত্তর ফিরিয়ে দেওয়া।
// API key এখানে (সার্ভারে) থাকে, অ্যাপের ভেতরে থাকে না —
// তাই কেউ APK খুলেও key চুরি করতে পারবে না।
//
// লোকাল টেস্ট: node server.js
// ডিপ্লয়: Render.com / Railway.app / Vercel — নিচে গাইড আছে
// ==========================================================

const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());              // যেকোনো জায়গা থেকে রিকোয়েস্ট আসতে দেয় (চাইলে পরে নির্দিষ্ট ডোমেইনে সীমাবদ্ধ করা যাবে)
app.use(express.json({ limit: "15mb" })); // ছবি বেস৬৪ আকারে আসবে, তাই বড় লিমিট দরকার

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY; // এটা .env ফাইলে বা হোস্টিং সাইটের "Environment Variables"-এ বসাবে, কোডে সরাসরি লিখবে না

app.get("/", (req, res) => {
  res.send("ঘরসাজAI backend চলছে ✅");
});

app.post("/api/suggest", async (req, res) => {
  try {
    if (!ANTHROPIC_API_KEY) {
      return res.status(500).json({ error: "ANTHROPIC_API_KEY সেট করা নেই। হোস্টিং সাইটের Environment Variables-এ যোগ করো।" });
    }

    const { style, budget, length, width, photos } = req.body;
    // photos: array of { dataUrl, mimeType } — ঠিক যেভাবে ফ্রন্টএন্ড থেকে পাঠানো হয়

    if (!style || !budget || !length || !width || !photos || photos.length !== 4) {
      return res.status(400).json({ error: "সব তথ্য (style, budget, length, width, ৪টা photo) পাঠানো হয়নি।" });
    }

    const imageBlocks = photos.map(p => ({
      type: "image",
      source: {
        type: "base64",
        media_type: p.mimeType,
        data: p.dataUrl.split(",")[1] // "data:image/jpeg;base64,...." থেকে শুধু base64 অংশ নেওয়া
      }
    }));

    const prompt = `তুমি একজন ইন্টেরিয়র ডেকোরেশন বিশেষজ্ঞ। নিচের তথ্য অনুযায়ী রুম সাজানোর পরিকল্পনা দাও।

স্টাইল: ${style}
বাজেট: ${budget} টাকা
রুমের মাপ: ${length} ফুট x ${width} ফুট
৪টা ছবি রুমের চার কোণ থেকে তোলা।

প্রথমে ছবিগুলো ভালো করে দেখো — রুমে বর্তমানে কী কী জিনিস আছে এবং সেগুলো এলোমেলো/অগোছালো থাকলে কীভাবে গুছিয়ে/সরিয়ে রাখলে ভালো দেখাবে তা চিহ্নিত করো।

শুধু নিচের JSON ফরম্যাটে উত্তর দাও, অন্য কোনো টেক্সট ছাড়া, কোনো markdown code fence ছাড়া:
{
  "overview": "২৫ শব্দের মধ্যে সংক্ষিপ্ত পরিকল্পনার সারমর্ম (বাংলায়)",
  "reorganize": [
    {"observation": "ছবিতে কী দেখেছ (বাংলায়)", "suggestion": "কোথায়/কীভাবে সরানো উচিত (বাংলায়)"}
  ],
  "items": [
    {"name": "আইটেমের নাম (বাংলায়)", "placement": "কোথায় বসবে (বাংলায়)", "reason": "কেন দরকার (বাংলায়)", "price_low": 500, "price_high": 1500}
  ],
  "total_low": 0,
  "total_high": 0
}
"reorganize" এ সর্বোচ্চ ৩টা পয়েন্ট, "items" এ সর্বোচ্চ ৫টা আইটেম দাও। দাম টাকায়, সংখ্যা হিসেবে।`;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1000,
        messages: [{ role: "user", content: [...imageBlocks, { type: "text", text: prompt }] }]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Anthropic API error:", data);
      return res.status(response.status).json({ error: data.error?.message || "AI থেকে উত্তর পাওয়া যায়নি।" });
    }

    const textBlock = (data.content || []).find(b => b.type === "text");
    if (!textBlock) return res.status(500).json({ error: "AI-এর উত্তরে টেক্সট পাওয়া যায়নি।" });

    const cleaned = textBlock.text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);
    res.json(parsed);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "সার্ভারে সমস্যা হয়েছে: " + err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
