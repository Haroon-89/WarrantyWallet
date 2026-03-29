export function parseReceiptText(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const result = {
    productName: '',
    brand: '',
    price: '',
    purchaseDate: '',
    storeName: '',
    notes: '',
    rawText: text,
  };

  // Price: look for currency symbols or patterns like 1,299.00 / Rs.999 / INR 500
  const priceMatch = text.match(/(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)/i)
    || text.match(/\b(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?)\b/)
    || text.match(/\btotal[:\s]+[\w\s]*([\d,]+\.\d{2})/i);
  if (priceMatch) result.price = priceMatch[1].replace(/,/g, '');

  // Date: DD/MM/YYYY, DD-MM-YYYY, YYYY-MM-DD, DD Mon YYYY
  const dateMatch = text.match(/\b(\d{2}[\/\-]\d{2}[\/\-]\d{4})\b/)
    || text.match(/\b(\d{4}[\/\-]\d{2}[\/\-]\d{2})\b/)
    || text.match(/\b(\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4})\b/i);
  if (dateMatch) {
    const raw = dateMatch[1];
    // Convert DD/MM/YYYY to YYYY-MM-DD
    const dmyMatch = raw.match(/^(\d{2})[\/\-](\d{2})[\/\-](\d{4})$/);
    if (dmyMatch) {
      result.purchaseDate = `${dmyMatch[3]}-${dmyMatch[2]}-${dmyMatch[1]}`;
    } else {
      result.purchaseDate = raw;
    }
  }

  // Store name: usually first non-empty line or line with "store", "mart", "shop", "electronics"
  const storeKeywords = /store|mart|shop|electronics|retail|supermarket|bazaar|centre|center|pvt|ltd/i;
  const storeLine = lines.find(l => storeKeywords.test(l) && l.length < 60);
  if (storeLine) result.storeName = storeLine;

  // Product name: look for lines with known product keywords, or use first substantial line
  const productKeywords = /tv|television|phone|mobile|laptop|refrigerator|washing|machine|ac|air\s*condition|microwave|camera|watch|tablet|ipad|iphone|samsung|lg|sony|whirlpool|bosch|dell|hp|lenovo|apple/i;
  const productLine = lines.find(l => productKeywords.test(l) && l.length < 80);
  if (productLine) {
    result.productName = productLine;
    // Try to extract brand from product line
    const brandMatch = productLine.match(/\b(samsung|lg|sony|apple|whirlpool|bosch|dell|hp|lenovo|nokia|oneplus|mi|xiaomi|oppo|vivo|realme|asus|acer|toshiba|panasonic|philips)\b/i);
    if (brandMatch) result.brand = brandMatch[1];
  } else {
    // Fallback: first line that looks like a product (not a number, not too short)
    const fallback = lines.find(l => l.length > 5 && l.length < 60 && !/^\d+$/.test(l) && !/^(date|time|bill|invoice|receipt|thank|welcome)/i.test(l));
    if (fallback) result.productName = fallback;
  }

  // Notes: collect any warranty-related lines
  const warrantyLine = lines.find(l => /warranty|guarantee|service|support/i.test(l));
  if (warrantyLine) result.notes = warrantyLine;

  return result;
}
