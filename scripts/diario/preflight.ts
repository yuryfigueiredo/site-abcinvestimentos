import { verifyDiarioPreflight } from '../../src/lib/diario/preflight';

try {
  const args = process.argv.slice(2);
  const rootIndex = args.indexOf('--root');
  if (
    (args.length !== 0 && !(args.length === 2 && rootIndex === 0)) ||
    (rootIndex >= 0 && (!args[1] || args[1].startsWith('--')))
  ) {
    throw new Error('Usage: diario:preflight [--root <path>]');
  }
  const root = rootIndex >= 0 ? args[1] : process.cwd();

  if (rootIndex >= 0) verifyDiarioPreflight(root, root);
  else verifyDiarioPreflight(root);
  console.log(`Preflight do Diário aprovado: ${root}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Falha desconhecida no preflight do Diário do Investidor.');
  process.exitCode = 1;
}
