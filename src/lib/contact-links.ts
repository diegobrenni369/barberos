// Client-side links only: opening WhatsApp or the dialer does not send messages from the server.
export function contactPhone(phone: string | null | undefined) {
  const value = phone?.trim();
  if (!value || value.length > 30 || !/^[+\d\s().-]+$/.test(value)) return null;
  const compact = value.replace(/[\s().-]/g, "");
  const digits = compact.replace(/^00/, "").replace(/^\+/, "");
  if (!/^\d{7,15}$/.test(digits)) return null;
  // Manual customer entry still accepts local Chilean mobile numbers without country code.
  const international = digits.length === 9 ? `56${digits}` : digits;
  if (!/^[1-9]\d{7,14}$/.test(international)) return null;
  return { dial: `tel:+${international}`, whatsapp: `https://wa.me/${international}` };
}
