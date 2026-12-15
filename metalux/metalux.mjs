export const cycle = [
  ['0x03', 'DETECTAR'],
  ['0x06', 'INTEGRAR'],
  ['0x09', 'EXPANDIR'],
  ['0x07', 'SELAR'],
];
export const windows = ['session-iframe', 'hub-uno', 'dual-app', 'vida-kodemanager'];
export const modes = ['blend', 'interleave', 'compress', 'expand', '369'];
export const vocabulary = [
  'META LUX', 'Hórus', 'Vida Kode Manager', 'MIXAT∆GØRA', 'História Viva',
  'Motor 369', 'Motor 7', 'Motor 12', 'DualBook 78K', 'WHATLOOP',
];
export const storageKeys = [
  'KOBLLUX_TRIADE_ABC_WHATLOOP',
  'KOBLLUX_LADO_A_DELTA_A',
  'KOBLLUX_LADO_B_DELTA_B',
  'KOBLLUX_LADO_C_DELTA_C',
  'KOBLLUX_RODA_VIVA_DELTA3:<sha256>',
  'KOBLLUX_METALUX_RECEIPT:<sha256>',
  'unoStackSessions',
  'dual_tabs_<window_id>',
  ...['last', 'frags', 'library', 'arquetipos'].map(key => 'kobllux_vidakodemanager_' + key),
];
export const domClasses = ['session-window', 'rv-card'];
export const domAttributes = ['data-window', 'data-window-id', 'data-case-id', 'data-opcode', 'data-fase'];

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const sha256Pattern = /^[a-f0-9]{64}$/;
const repo = 'truetruextrue/minuz'; // substituir por owner/repo na instalação; original KOB--NODE hash preservado no manifesto

function exactKeys(value, expected) {
  return value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === expected.length &&
    expected.every(key => Object.hasOwn(value, key));
}

export function makeRequest(caseId, windowId, mode, parent = null) {
  return validateRequest({
    schema: 'kobllux.metalux.request.v1',
    case_id: caseId,
    window_id: windowId,
    mix_mode: mode,
    parent_sha256: parent,
  });
}

export function validateRequest(input) {
  if (!exactKeys(input, ['schema', 'case_id', 'window_id', 'mix_mode', 'parent_sha256']) ||
      input.schema !== 'kobllux.metalux.request.v1' ||
      typeof input.case_id !== 'string' || !uuid.test(input.case_id) ||
      !windows.includes(input.window_id) || !modes.includes(input.mix_mode) ||
      !(input.parent_sha256 === null || (typeof input.parent_sha256 === 'string' &&
        sha256Pattern.test(input.parent_sha256)))) {
    throw new Error('Pedido Metalux inválido. Confira o caso, a janela, o modo e o selo anterior.');
  }
  return {
    schema: input.schema, case_id: input.case_id, window_id: input.window_id,
    mix_mode: input.mix_mode, parent_sha256: input.parent_sha256,
  };
}

export async function hash(value) {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function makeReceipt(input, workflow) {
  const request = validateRequest(input);
  if (!exactKeys(workflow, ['repository', 'run_id', 'attempt', 'commit']) ||
      workflow.repository !== repo || typeof workflow.run_id !== 'string' ||
      !/^[1-9][0-9]{0,19}$/.test(workflow.run_id) ||
      typeof workflow.attempt !== 'string' || !/^[1-9][0-9]{0,6}$/.test(workflow.attempt) ||
      typeof workflow.commit !== 'string' || !/^[a-f0-9]{40}$/.test(workflow.commit)) {
    throw new Error('Metadados do workflow Metalux inválidos.');
  }
  const payload = {
    schema: 'kobllux.metalux.receipt.v1',
    request,
    request_sha256: await hash(request),
    workflow: { repository: repo, run_id: workflow.run_id, attempt: workflow.attempt, commit: workflow.commit },
    cycle,
    vocabulary,
    storage_keys: storageKeys,
    dom_classes: domClasses,
    dom_attributes: domAttributes,
  };
  return { ...payload, sha256: await hash(payload) };
}

export async function validateReceipt(receipt) {
  const expected = await makeReceipt(receipt?.request, receipt?.workflow);
  if (!exactKeys(receipt, Object.keys(expected)) ||
      !Object.entries(expected).every(([key, value]) => JSON.stringify(receipt[key]) === JSON.stringify(value))) {
    throw new Error('O conteúdo do recibo diverge do seu selo.');
  }
  return expected;
}
