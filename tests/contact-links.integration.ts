import assert from "node:assert/strict";
import { contactPhone } from "../src/lib/contact-links";

const chile = { dial: "tel:+56912345678", whatsapp: "https://wa.me/56912345678" };
assert.deepEqual(contactPhone("+56 9 1234 5678"), chile);
assert.deepEqual(contactPhone("9 1234 5678"), chile);
assert.deepEqual(contactPhone("0056 9 1234 5678"), chile);
assert.deepEqual(contactPhone("+1 (555) 123-4567"), { dial: "tel:+15551234567", whatsapp: "https://wa.me/15551234567" });
for (const invalid of [null, undefined, "", "Sin teléfono", "123", "abc", "+56 9 1234 5678 ext 2", "+0123456789", "1234567890123456"]) {
  assert.equal(contactPhone(invalid), null);
}
console.log("PASS: enlaces de contacto WhatsApp y llamada");
