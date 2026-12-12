import password from '@inquirer/password';
import { saveKey } from './encrypted-env.mjs';

const apiKey = process.env.GEMINI_API_KEY || await password({ message: 'Ключ Gemini API' });
const passphrase = await password({ message: 'Новий пароль (від 16 символів)', mask: '*' });
const confirmation = await password({ message: 'Повтори пароль', mask: '*' });
if (passphrase !== confirmation) throw new Error('Паролі різні.');
saveKey(apiKey, passphrase);
console.log('Ключ збережено в .env.encrypted.');
