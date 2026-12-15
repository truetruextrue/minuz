import { webcrypto } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { makeReceipt } from './metalux.mjs';

globalThis.crypto ??= webcrypto;
const input = process.env.METALUX_REQUEST;
if (!input || Buffer.byteLength(input, 'utf8') > 2048) {
  throw new Error('Pedido Metalux ausente ou acima do tamanho previsto.');
}

const receipt = await makeReceipt(JSON.parse(input), {
  repository: process.env.GITHUB_REPOSITORY,
  run_id: process.env.GITHUB_RUN_ID,
  attempt: process.env.GITHUB_RUN_ATTEMPT,
  commit: process.env.GITHUB_SHA,
});
await writeFile('metalux-receipt.json', JSON.stringify(receipt, null, 2) + '\n', { flag: 'wx' });
console.log('Pedido conferido: ' + receipt.request_sha256);
console.log('Recibo selado: ' + receipt.sha256);
