'use strict';
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

// Focused handler tests inject controlled adapters. Preserve the implementation,
// dropping only import/export declarations from the parsed module syntax tree.
function readModule(filename) {
  const source = fs.readFileSync(path.join(__dirname, filename), 'utf8');
  return ts.createSourceFile(filename, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
}
function readTestModule(filename) {
  const module = readModule(filename);
  return module.statements.filter(node => !ts.isImportDeclaration(node) && !ts.isExportDeclaration(node)).map(node => node.getText(module)).join('\n');
}
function readTestFunctions(filename, names) {
  const module = readModule(filename);
  const functions = module.statements.filter(node => ts.isFunctionDeclaration(node) && names.includes(node.name?.text));
  if (functions.length !== names.length) throw new Error('Required test functions not found: ' + filename);
  return functions.map(node => node.getText(module)).join('\n');
}
module.exports = { readTestModule, readTestFunctions };
