import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import password from '@inquirer/password';

const file = new URL('../.env.encrypted', import.meta.url);

function deriveKey(passphrase, salt) {
  return scryptSync(passphrase, salt, 32, { N: 131072, r: 8, p: 1, maxmem: 256 * 1024 * 1024 });
}

export function saveKey(apiKey, passphrase, destination = file) {
  if (!apiKey?.trim() || passphrase.length < 16) throw new Error('Потрібні ключ і пароль від 16 символів.');
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', deriveKey(passphrase, salt), iv);
  const encrypted = Buffer.concat([cipher.update(apiKey, 'utf8'), cipher.final()]);
  const payload = Buffer.concat([salt, iv, cipher.getAuthTag(), encrypted]);
  writeFileSync(destination, 'GEMINI_API_KEY=v1:' + payload.toString('base64') + '\n', {
    flag: 'wx', mode: 0o600,
  });
}

export async function loadKey(destination = file, prompt = password) {
  let content;
  try {
    content = readFileSync(destination, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return process.env.GEMINI_API_KEY;
    throw error;
  }

  const value = parseEnv(content).GEMINI_API_KEY;
  if (!value?.startsWith('v1:')) throw new Error('Невідомий формат .env.encrypted.');
  const payload = Buffer.from(value.slice(3), 'base64');
  const passphrase = await prompt({ message: 'Пароль Film Mood для Gemini API', mask: '*' });
  const salt = payload.subarray(0, 16);
  const iv = payload.subarray(16, 28);
  const tag = payload.subarray(28, 44);
  try {
    const decipher = createDecipheriv('aes-256-gcm', deriveKey(passphrase, salt), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(payload.subarray(44)), decipher.final()]).toString('utf8');
  } catch {
    throw new Error('Неправильний пароль або пошкоджений файл .env.encrypted.');
  }
}
