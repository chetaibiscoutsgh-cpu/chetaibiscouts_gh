// حسابات القادة: مفتاح النشر يحفظ مشفرا بكلمة مرور كل قائد
const Accounts = {
  b64: (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))),
  bytes: (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0)),
  async key(password, salt) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' }, base,
      { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  },
  async encrypt(token, password) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await Accounts.key(password, salt), new TextEncoder().encode(token));
    return { salt: Accounts.b64(salt), iv: Accounts.b64(iv), data: Accounts.b64(data) };
  },
  async decrypt(entry, password) {
    const key = await Accounts.key(password, Accounts.bytes(entry.salt));
    const out = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: Accounts.bytes(entry.iv) }, key, Accounts.bytes(entry.data));
    return new TextDecoder().decode(out);
  },
  // كلمة مرور عشوائية قوية (الملف المشفر عام)
  password: () => Accounts.b64(crypto.getRandomValues(new Uint8Array(15))),
};
