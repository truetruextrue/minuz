import { makeRequest, modes, validateReceipt, windows } from './metalux.mjs';

const receiptPrefix = 'KOBLLUX_METALUX_RECEIPT:';
const caseKey = 'KOBLLUX_METALUX_ACTIVE_CASE';
const field = id => document.getElementById(id);
let currentCase;
let parent = null;

function showCase() {
  field('id-caso').value = currentCase;
  field('metalux-window').dataset.caseId = currentCase;
  field('metalux-window').dataset.windowId = field('id-janela').value;
}

function status(text) {
  field('mensagem').textContent = text;
}

function error(value) {
  status(value instanceof Error ? value.message : 'Falha ao acessar a ponte Metalux.');
}

function options(control, values) {
  control.replaceChildren(...values.map(value => new Option(value, value)));
}

async function receive(input) {
  const receipt = await validateReceipt(input);
  const key = receiptPrefix + receipt.sha256;
  const alreadySaved = localStorage.getItem(key) !== null;
  const { request, workflow } = receipt;
  if (!alreadySaved) localStorage.setItem(key, JSON.stringify(receipt));
  const nextCase = { caseId: request.case_id, windowId: request.window_id, mode: request.mix_mode, parent: receipt.sha256 };
  localStorage.setItem(caseKey, JSON.stringify(nextCase));
  applyCase(nextCase);
  field('selo').textContent = 'SHA-256 do recibo · ' + receipt.sha256;
  const link = field('execucao');
  link.href = 'https://github.com/' + workflow.repository + '/actions/runs/' + workflow.run_id;
  link.hidden = false;
  field('fragmento').hidden = false;
  field('texto').value = [
    'MIXAT∆GØRA · MIX:' + request.mix_mode,
    'Contexto: ' + receipt.vocabulary.join(' · '),
    'Caso ' + request.case_id + ' · Janela ' + request.window_id,
    'Origem: ' + link.href,
    'Selo ' + receipt.sha256,
  ].join('\n');
  status(alreadySaved ? 'Este recibo já está salvo.' : 'Recibo do workflow conferido e salvo no localStorage.');
}

function applyCase(saved) {
  makeRequest(saved.caseId, saved.windowId, saved.mode, saved.parent);
  currentCase = saved.caseId;
  parent = saved.parent;
  field('id-janela').value = saved.windowId;
  field('modo').value = saved.mode;
  showCase();
}

field('id-janela').addEventListener('change', showCase);
field('pedido').addEventListener('click', () => {
  try {
    const mode = field('modo').value;
    const windowId = field('id-janela').value;
    const request = makeRequest(currentCase, windowId, mode, parent);
    localStorage.setItem(caseKey, JSON.stringify({ caseId: currentCase, windowId, mode, parent }));
    const url = URL.createObjectURL(new Blob([JSON.stringify(request, null, 2) + '\n'], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'metalux-request.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status('Pedido pronto para o workflow.');
  } catch (err) {
    error(err);
  }
});

field('recibo').addEventListener('change', async event => {
  try {
    if (event.target.files[0]) await receive(JSON.parse(await event.target.files[0].text()));
  } catch (err) {
    error(err);
  } finally {
    event.target.value = '';
  }
});

field('copiar').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(field('texto').value);
    status('Fragmento copiado.');
  } catch (err) {
    field('texto').select();
    error(err);
  }
});

async function start() {
  options(field('id-janela'), windows);
  options(field('modo'), modes);
  const saved = localStorage.getItem(caseKey);
  applyCase(saved ? JSON.parse(saved) : { caseId: crypto.randomUUID(), windowId: 'vida-kodemanager', mode: '369', parent: null });
  if (new URLSearchParams(location.search).get('volta') === '1') {
    const response = await fetch('./metalux-receipt.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Recibo desta rodada indisponível.');
    await receive(await response.json());
  } else if (parent) {
    const raw = localStorage.getItem(receiptPrefix + parent);
    if (raw) {
      await receive(JSON.parse(raw));
      applyCase(JSON.parse(saved));
    }
  }
}
start().catch(error);
