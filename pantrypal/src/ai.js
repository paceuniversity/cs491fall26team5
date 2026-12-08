import { getAI, getGenerativeModel, GoogleAIBackend } from "firebase/ai";
import { app } from "./firebase.js";

const ai = getAI(app, { backend: new GoogleAIBackend() });

const model = getGenerativeModel(ai, {
  model: "gemini-3.5-flash-lite",
  generationConfig: { responseMimeType: "application/json" },
});

const prompt = `You are reading a grocery receipt. List every food item.
Turn short codes into real names (for example "CHKN BRST" becomes "Chicken breast").
Skip anything that isn't food, like bags, tax, and totals.
For each item, guess where it's stored (Fridge, Freezer, Pantry, or Counter)
and how many days it usually lasts.
Reply with only a JSON array like:
[{"name": "Chicken breast", "place": "Fridge", "days": 3}]`;

// Make photo smaller so it sends faster
async function shrinkImage(photoUrl) {
  const img = new Image();
  img.src = photoUrl;
  await img.decode();

  const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = img.width * scale;
  canvas.height = img.height * scale;
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);

  return canvas.toDataURL("image/jpeg", 0.7).split(",")[1];
}

const itemPrompt = `This is a photo of one food item. Tell me what it is.
Guess where it's stored (Fridge, Freezer, Pantry, or Counter)
and how many days it usually lasts.
Reply with only JSON like:
{"name": "Greek yogurt", "place": "Fridge", "days": 10}`;

export async function readItem(photoUrl, barcodeName) {
  const base64 = await shrinkImage(photoUrl);
  let text = itemPrompt;
  if (barcodeName) {
    text += `\nThe barcode says this is "${barcodeName}". If the photo shows something else, use what you see.`;
  }

  const result = await model.generateContent([
    text,
    { type: "inlineData", inlineData: { data: base64, mimeType: "image/jpeg" } },
  ]);

  return JSON.parse(result.response.text());
}


export async function readReceipt(photoUrl) {
  const base64 = await shrinkImage(photoUrl);

  const result = await model.generateContent([
    prompt,
    { type: "inlineData", inlineData: { data: base64, mimeType: "image/jpeg" } },
  ]);

  return JSON.parse(result.response.text());
}

export async function suggestSwaps(missing, pantry) {
  const text = `I want to cook a recipe but I'm missing: ${missing}.
Here's what I have: ${pantry}.
For each missing item, suggest one swap a cook would actually use, with a similar taste or texture.
Only pick something from my list if a real cook would make that swap. Don't force it.
Otherwise suggest a common store item instead, like capers for olives or dill for parsley.
Skip items that have no good swap, like the main meat or fish.
Reply with only JSON like:
[{"missing": "tortillas", "swap": "pita bread"}]`;

  const result = await model.generateContent(text);
  return JSON.parse(result.response.text());
}

export async function writeSteps(title, ingredients) {
  const text = `Write simple cooking steps for "${title}".
Ingredients: ${ingredients}.
Keep it to 4 to 8 short steps a home cook can follow.
Reply with only a JSON array of strings like:
["Heat the oil in a pan.", "Add the onions and cook for 5 minutes."]`;

  const result = await model.generateContent(text);
  return JSON.parse(result.response.text());
}
