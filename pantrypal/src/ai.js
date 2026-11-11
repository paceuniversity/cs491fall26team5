import { getAI, getGenerativeModel, GoogleAIBackend } from "firebase/ai";
import { app } from "./firebase.js";

const ai = getAI(app, { backend: new GoogleAIBackend() });

const model = getGenerativeModel(ai, {
  model: "gemini-3.8-flash",
  generationConfig: { responseMimeType: "application/json" },
});

const prompt = `You are reading a grocery receipt. List every food item.
Turn short codes into real names (for example "CHKN BRST" becomes "Chicken breast").
Skip anything that isn't food, like bags, tax, and totals.
For each item, guess where it's stored (Fridge, Freezer, Pantry, or Counter)
and how many days it usually lasts.
Reply with only a JSON array like:
[{"name": "Chicken breast", "place": "Fridge", "days": 3}]`;

export async function readReceipt(photoUrl) {
  const blob = await fetch(photoUrl).then((r) => r.blob());

  const base64 = await new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result.split(",")[1]);
    reader.readAsDataURL(blob);
  });

  const result = await model.generateContent([
    prompt,
    { type: "inlineData", inlineData: { data: base64, mimeType: blob.type || "image/jpeg" } },
  ]);

  return JSON.parse(result.response.text());
}