import { scannedItems } from "./data.js"

export async function readReceipt(photo) {
    await new Promise(r => setTimeout(r, 1500))
    return scannedItems
}