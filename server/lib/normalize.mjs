export const RUN_STATUSES = [
  'Success',
  'Compile Error',
  'Runtime Error',
  'Time Limit Exceeded',
];

function safeString(value) {
  return typeof value === 'string' ? value : value == null ? '' : String(value);
}

function optionalNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export function normalizeResult({
  status,
  stdout = '',
  stderr = '',
  compileOutput = '',
  exitCode = null,
  time = null,
  memory = null,
  provider = 'unknown',
}) {
  return {
    status: RUN_STATUSES.includes(status) ? status : 'Runtime Error',
    stdout: safeString(stdout).slice(0, 200_000),
    stderr: safeString(stderr).slice(0, 100_000),
    compile_output: safeString(compileOutput).slice(0, 100_000),
    exit_code: optionalNumber(exitCode),
    time: optionalNumber(time),
    memory: optionalNumber(memory),
    provider,
  };
}

export function looksLikeTimeout(...values) {
  const text = values.filter(Boolean).join('\n').toLowerCase();
  return (
    text.includes('time limit exceeded') ||
    text.includes('timed out') ||
    text.includes('timeout') ||
    text.includes('killed') ||
    text.includes('wall time')
  );
}

export function friendlyProviderMessage(status, text, provider = 'piston') {
  const lower = safeString(text).toLowerCase();
  if (status === 404) {
    return 'The sandbox could not find that language runtime. Install the language pack (Piston) or check the provider configuration.';
  }
  if (status === 429) {
    return 'The sandbox is rate limiting requests right now. Please wait a moment and try again.';
  }
  if (status === 401 || status === 403) {
    return provider === 'piston'
      ? 'The sandbox rejected this request. The public Piston API is whitelist-only now, so run a local Piston instance (see README.md) or switch EXECUTION_PROVIDER to judge0.'
      : 'The sandbox rejected the server credentials. Check JUDGE0_API_KEY and JUDGE0_HOST in your environment variables.';
  }
  if (lower.includes('whitelist') || lower.includes('not whitelisted')) {
    return 'The public Piston API is whitelist-only. Run a local Piston instance (see README.md) or switch EXECUTION_PROVIDER to judge0.';
  }
  if (lower.includes('language') && (lower.includes('not found') || lower.includes('unsupported'))) {
    return 'That language is not installed in the sandbox yet. Install its language pack or choose another language.';
  }
  if (lower.includes('econnrefused') || lower.includes('fetch failed')) {
    return 'Could not reach the sandbox. If you are using local Piston, make sure the Docker container is running on port 2000.';
  }
  return 'The sandbox service could not complete this run. Please try again in a moment.';
}
