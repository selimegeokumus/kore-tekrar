// Kitap ve TOPIK paketlerini şifreleyip paket/*.bin olarak yayına hazırlar (kullanıcı isteği: AirDrop'suz kurulum).
// Şifre olmadan içerik okunamaz: PBKDF2-SHA256 (200 000 tur) + AES-GCM-256. Şifre paket_sifresi.txt'de (git'e girmez).
// Biçim: "KT1" + tuz(16) + iv(12) + şifreli veri.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { webcrypto as wc, randomBytes } from 'node:crypto';
const kok = new URL('../', import.meta.url).pathname, sf = kok + 'paket_sifresi.txt';
if (!existsSync(sf)) {
  const H = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', b = randomBytes(16);
  writeFileSync(sf, Array.from(b, x => H[x % H.length]).join('').replace(/(.{4})(?!$)/g, '$1-') + '\n');
}
const parola = readFileSync(sf, 'utf8').trim();
async function sifrele(metin) {
  const tuz = randomBytes(16), iv = randomBytes(12);
  const k0 = await wc.subtle.importKey('raw', new TextEncoder().encode(parola), 'PBKDF2', false, ['deriveKey']);
  const k = await wc.subtle.deriveKey({ name: 'PBKDF2', salt: tuz, iterations: 200000, hash: 'SHA-256' }, k0, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const v = new Uint8Array(await wc.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(metin)));
  return Buffer.concat([Buffer.from('KT1'), tuz, iv, v]);
}
mkdirSync(kok + 'paket', { recursive: true });
for (const [g, c] of [['kitap_paketi.json', 'kitap.bin'], ['topik_paketi.json', 'topik.bin']]) {
  const m = readFileSync(kok + g, 'utf8'); JSON.parse(m);
  const b = await sifrele(m); writeFileSync(kok + 'paket/' + c, b);
  console.log(`paket/${c}: ${(b.length / 1048576).toFixed(1)} MB`);
}
