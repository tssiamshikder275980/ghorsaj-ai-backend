# ঘরসাজAI Backend — ডিপ্লয় গাইড

## ধাপ ১: Anthropic API Key বানাও
1. https://console.anthropic.com এ যাও, একাউন্ট বানাও/লগইন করো
2. বাম মেনু থেকে "API Keys" এ যাও, "Create Key" চাপো
3. key টা কপি করে রাখো (এটা একবারই দেখাবে)
4. "Billing" থেকে কিছু ক্রেডিট যোগ করো (কার্ড লাগবে)

## ধাপ ২: GitHub-এ কোড আপলোড করো
1. github.com এ একটা নতুন repository বানাও (যেমন "ghorsaj-ai-backend")
2. এই ফোল্ডারের ৩টা ফাইল (server.js, package.json, .env.example) আপলোড করো
   - GitHub-এর ওয়েবসাইট থেকেই "Add file > Upload files" দিয়ে সরাসরি আপলোড করা যায়, কম্পিউটার লাগে না

## ধাপ ৩: Render.com-এ ফ্রি হোস্ট করো
1. https://render.com এ যাও, GitHub দিয়ে লগইন করো
2. "New +" > "Web Service" চাপো
3. তোমার GitHub repo সিলেক্ট করো
4. Settings:
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Instance Type: Free
5. "Environment" ট্যাবে যাও, একটা Environment Variable যোগ করো:
   - Key: `ANTHROPIC_API_KEY`
   - Value: (তোমার ধাপ ১-এ কপি করা key)
6. "Create Web Service" চাপো, ২-৩ মিনিট অপেক্ষা করো

## ধাপ ৪: URL কপি করো
ডিপ্লয় শেষ হলে Render তোমাকে একটা URL দেবে, যেমন:
`https://ghorsaj-ai-backend.onrender.com`

এই URL-টা `room-decor.html` ফাইলে `BACKEND_URL` ভ্যারিয়েবলে বসাও।

## একটা কথা
Render-এর ফ্রি প্ল্যানে সার্ভার কিছুক্ষণ ব্যবহার না হলে ঘুমিয়ে পড়ে (sleep), তাই প্রথম রিকোয়েস্টে ৩০-৫০ সেকেন্ড বেশি সময় লাগতে পারে। এটা স্বাভাবিক, বাগ না। ইউজার বেশি হলে পরে paid প্ল্যানে যেতে হবে।
