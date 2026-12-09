import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

// The browser source is plain JavaScript; check module linkage and undefined
// identifiers independently from the TypeScript worker/framework check.
const root = path.resolve('frontend');
const files = fs
  .readdirSync(root)
  .filter((name) => name.endsWith('.js'))
  .map((name) => path.join(root, name));
const program = ts.createProgram(files, {
  allowJs: true,
  checkJs: true,
  noEmit: true,
  skipLibCheck: true,
  target: ts.ScriptTarget.ESNext,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
});
const linkage = new Set([2304, 2305, 2306, 2395, 2440, 2451, 2459, 2552, 2724]);
const errors = program.getSemanticDiagnostics().filter((error) => linkage.has(error.code));
if (errors.length) {
  console.error(
    ts.formatDiagnosticsWithColorAndContext(errors, {
      getCurrentDirectory: () => process.cwd(),
      getCanonicalFileName: (name) => name,
      getNewLine: () => '\n',
    }),
  );
  process.exitCode = 1;
} else console.log('Frontend module linkage and declarations verified.');
