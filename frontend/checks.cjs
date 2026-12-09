'use strict';
// Checks for a clean browser build and complete locale dictionaries.
// Runs entirely in memory; never reads or mutates a user's browser state.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const { spawnSync }=require('node:child_process');
const {readTestModule}=require('./test-source.cjs');
const root=path.resolve(__dirname,'..');
const productionSeed=[JSON.parse(fs.readFileSync(path.join(root,'server/seed.js'),'utf8').replace(/^export const seedRoom = /,'').trim().replace(/;$/,''))];
let checks=0;
function pass(message){checks++;console.log('PASS '+message);}
assert.equal(productionSeed[0].items.length,0);
assert.equal(productionSeed[0].participants.length,0);
assert(!fs.existsSync(path.join(root,'public/catalog')));
const builtHtml=fs.readFileSync(path.join(root,'public/app.html'),'utf8');
const builtJs=fs.readFileSync(path.join(root,'public/app.js'),'utf8');
assert.match(builtHtml,/src="\/app\.js"/);
assert.match(builtHtml,/href="\/app\.css"/);
assert.equal(spawnSync(process.execPath,['--check',path.join(root,'public/app.js')]).status,0);
assert.equal(spawnSync(process.execPath,['--input-type=module','-e',"globalThis.window={__SWAPCIRCLE_SERVER__:true}; await import('./frontend/app.js');"],{cwd:root}).status,0,'Frontend ES module graph must resolve');
assert(!builtJs.includes('Synthetic test item'));
assert(!builtJs.includes('Test participant'));
assert(!builtJs.includes('data:image/jpeg;base64,'));
assert(!builtJs.includes('/catalog/'));
for(const path of ['/api/auth/code','/api/auth/verify','/api/logout'])assert(!builtJs.includes(path),'Retired endpoint must not ship: '+path);

const after=JSON.parse(fs.readFileSync(path.join(root,'tests/fixtures/room.json'),'utf8'));
pass('Production starts empty; all exchange fixtures are isolated from the production build');

const modules=['base','catalog','exchange','account','auth','form'].filter(n=>fs.existsSync(path.join(__dirname,n+'.js')));
const dictionaries={base:'sc28ShellCopy',catalog:'sc28CatalogCopy',exchange:'sc28ExchangeCopy',account:'sc28AccountCopy',auth:'sc28AuthCopy',form:'sc28FormWords'};
for(const name of modules){
 const code=readTestModule(name+'.js');
 assert(!/dangerouslySetInnerHTML|\.innerHTML\s*=/.test(code),name+' must render original item copy as plain text');
 const copy=vm.runInNewContext(code+'\n'+dictionaries[name]+';',{$u:structuredClone(after)}, {timeout:1000});
 const keys=Object.keys(copy.ru).sort();
 for(const language of ['en','cnr','tr']){
  assert.deepEqual(Object.keys(copy[language]).sort(),keys,name+' '+language+' has every UI copy key');
  for(const key of keys){
   const value=copy[language][key];assert.notEqual(value,'',name+'.'+language+'.'+key);
   assert.equal(typeof value,typeof copy.ru[key],name+'.'+language+'.'+key+' preserves message type');
   if(Array.isArray(value))assert.equal(value.length,copy.ru[key].length,name+'.'+language+'.'+key+' preserves option count');
  }
 }
}
pass(modules.join(', ')+' messages cover all four locales; original catalogue descriptions remain plain text');
console.log('\n'+checks+' acceptance groups passed.');
