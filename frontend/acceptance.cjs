'use strict';
// Focused v29 acceptance. All fixtures live in memory; these checks never
// inspect or alter a user's browser profile, emails, or saved accounts.
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const {readTestModule,readTestFunctions}=require('./test-source.cjs');
const root=path.resolve(__dirname,'..');
const {exchangeEngine}=require('../server/engine.js');
const {applySwipeHistory,swipeHistoryFor}=require('../server/swipe-history.js');
const {confirmedReviewOutcome,reviewState}=require('./review-outcome.js');
let checks=0;
function pass(message){checks++;console.log('PASS '+message);}
function plain(value){return JSON.parse(JSON.stringify(value));}
function moduleFunctions(filename,names,globals={}){
  const source=(filename==='catalog.js'?readTestModule('item-preview.js')+'\n':'')+readTestModule(filename);
  return vm.runInNewContext(source+'\n({'+names.join(',')+'});',globals,{timeout:1000,filename});
}
function memoryStorage(initial={}){
  const data=new Map(Object.entries(initial)),writes=[];
  let failure=null;
  function maybeFail(operation,key,value){
    writes.push({operation,key,value});
    if(failure&&failure(writes.length,operation,key,value))throw Object.assign(new Error('Storage unavailable'),{name:'QuotaExceededError'});
  }
  return {
    getItem:key=>data.has(key)?data.get(key):null,
    setItem(key,value){maybeFail('set',key,String(value));data.set(key,String(value));},
    removeItem(key){maybeFail('remove',key);data.delete(key);},
    key:index=>[...data.keys()][index]??null,
    get length(){return data.size;},
    writes,
    failWhen(fn){failure=fn;},
    snapshot(){return Object.fromEntries(data);}
  };
}
function deferred(){let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};}
function makeDeck(overrides={},initialStorage={}){
  const storage=memoryStorage(initialStorage),cells=[],effectQueue=[];
  let cursor=0,dirty=false,tree,rendering=false;
  const equal=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>Object.is(x,b[i]));
  const state=initial=>{
    const index=cursor++;
    if(!cells[index])cells[index]={value:typeof initial==='function'?initial():initial};
    return [cells[index].value,value=>{const next=typeof value==='function'?value(cells[index].value):value;if(!Object.is(next,cells[index].value)){cells[index].value=next;dirty=true;}}];
  };
  const ref=initial=>{const index=cursor++;if(!cells[index])cells[index]={current:initial};return cells[index];};
  const effect=(fn,deps)=>{
    const index=cursor++,previous=cells[index];
    if(previous&&deps&&equal(previous.deps,deps))return;
    cells[index]={deps,cleanup:previous?.cleanup};
    effectQueue.push(()=>{cells[index].cleanup?.();cells[index].cleanup=fn();});
  };
  const h=(type,props,...children)=>({type,props:props||{},children});
  const wishes=new Set(),calls={review:[],gate:[],open:[]};
  let sequence=0;
  let props={
    language:'ru',items:[{id:'a',title:'Camera A',category:'photo'},{id:'b',title:'Camera B',category:'photo'}],
    wishes,reviews:[],registered:true,deckKey:'signed-in',filterKey:'',busy:false,
    onBeforeDecision:async intent=>{calls.gate.push(intent);return true;},
    onReviewAction:async command=>commit(command),
    onOpen:id=>calls.open.push(id),onGrid(){},...overrides
  };
  function commit(command){
    calls.review.push(plain(command));
    const actor='fixture-account';
    const room={wishesByOwner:{[actor]:[...props.wishes]},swipeDecisionsByOwner:{[actor]:props.reviews}};
    const value={...command,reviewId:command.reviewId||'fixture-'+(++sequence)};
    if(command.type==='swipeImport')value.reviews=command.reviews.map(r=>({...r,reviewId:'fixture-'+(++sequence)}));
    const next=applySwipeHistory(room,actor,value,{available:id=>props.items.some(item=>item.id===id&&!item.scReserved&&!item.deletedAt&&!item.swappedAt),
      known:id=>props.items.some(item=>item.id===id),
      setWish:(input,id,wanted)=>({...input,wishesByOwner:{[actor]:wanted?[...new Set([...input.wishesByOwner[actor],id])]:input.wishesByOwner[actor].filter(x=>x!==id)}}),
      fail:code=>{throw new Error(code);}});
    props={...props,reviews:swipeHistoryFor(next,actor),wishes:new Set(next.wishesByOwner[actor])};
    return {reviews:props.reviews,wishes:[...props.wishes]};
  }
  const globals={console,Set,Map,Array,Date,Math,JSON,Promise,setTimeout,clearTimeout,
    localStorage:storage,requestAnimationFrame:fn=>{fn();return 1;},
    matchMedia:query=>({matches:query.includes('reduced-motion')||query.includes('650'),addEventListener(){},removeEventListener(){}}),
    w:{useState:state,useRef:ref,useEffect:effect,useLayoutEffect:effect,useMemo:(fn,deps)=>{const i=cursor++,previous=cells[i];if(!previous||!equal(previous.deps,deps))cells[i]={deps,value:fn()};return cells[i].value;},Fragment:'fragment'},
    scH:h,sc28Icon(){},sc28ItemPhoto(){},sc28ItemName:item=>item.title,sc28KnownCondition:()=>'',ad:{ru:{categories:{photo:'Фото'}}}
  };
  const {sc29SwipeDeck:Deck}=moduleFunctions('swipe.js',['sc29SwipeDeck'],globals);
  function render(){
    assert(!rendering,'Nested test render is not permitted');rendering=true;
    try{let limit=12;do{dirty=false;cursor=0;tree=Deck(props);while(effectQueue.length)effectQueue.shift()();assert(--limit>0,'Component effects settle');}while(dirty);return tree;}
    finally{rendering=false;}
  }
  function nodes(value=tree){
    const result=[];
    function visit(node){if(!node||typeof node!=='object')return;if(Array.isArray(node)){node.forEach(visit);return;}result.push(node);visit(node.children);}
    visit(value);return result;
  }
  function content(node){return node==null||typeof node==='boolean'?'':typeof node==='string'||typeof node==='number'?String(node):Array.isArray(node)?node.map(content).join(''):content(node.children);}
  function button(label){const node=nodes().find(n=>n.type==='button'&&(n.props['aria-label']===label||content(n)===label));assert(node,'Button exists: '+label);return node;}
  function photo(){const node=nodes().find(n=>n.type==='button'&&n.props.className==='sc29-swipe-photo');assert(node,'A visible swipe card exists');return node;}
  async function pump(turns=24){for(let n=0;n<turns;n++){await Promise.resolve();render();}}
  render();
  return {storage,calls,commit,button,photo,nodes,content,render,pump,setProps(next){props={...props,...next};render();},get props(){return props;},get tree(){return tree;}};
}

async function swipeChecks(){
  const helpers=moduleFunctions('swipe.js',['sc29GestureDecision','sc29ReviewQueue','sc29NormalizeReviews'],{Set,Map,Array,Date,Math,JSON,Promise});
  const {sc29GestureDecision:gesture,sc29ReviewQueue:queue,sc29NormalizeReviews:normalize}=helpers;
  assert.equal(gesture(90,8,320),'like');assert.equal(gesture(-90,-8,320),'skip');
  for(const [dx,dy] of [[12,2],[40,3],[100,160],[NaN,0],[Infinity,0]])assert.equal(gesture(dx,dy,320),null);
  const rows=[{itemId:'a',decision:'skip'},{itemId:'b',decision:'like',beforeWanted:true,changedWish:true},{itemId:'a',decision:'like'},null,{itemId:'c',decision:'unknown'}];
  assert.deepEqual(plain(normalize(rows)),[{itemId:'a',decision:'skip',beforeWanted:false,changedWish:false},{itemId:'b',decision:'like',beforeWanted:true,changedWish:false}]);
  assert.equal(normalize(Array.from({length:1005},(_,i)=>({itemId:'item-'+i,decision:'skip'}))).length,1005);
  const sample=[{id:'a'},{id:'b'},{id:'c',deletedAt:1},{id:'d',swappedAt:1},{id:'e',scReserved:true},{id:'f'}];
  assert.deepEqual(queue(sample,new Set(['b']),[{itemId:'a'}]).map(i=>i.id),['f']);
  assert.deepEqual(queue(sample,new Set(['b']),[{itemId:'a'}],'b').map(i=>i.id),['b','f']);
  assert(!queue(sample,new Set(),[],'e').some(i=>i.id==='e'));
  pass('Swipe intent rejects short/vertical/invalid gestures; authoritative queue excludes unavailable, reviewed and saved items without a history count cap');

  const deck=makeDeck();
  await deck.button('Хочу').props.onClick();await deck.pump();
  assert(deck.props.wishes.has('a'));assert.equal(deck.props.reviews[0].changedWish,true);
  await deck.button('Вернуть').props.onClick();await deck.pump();assert(!deck.props.wishes.has('a'));assert.equal(deck.props.reviews.length,0);
  assert.deepEqual(deck.calls.review.map(command=>command.type),['swipe','swipeUndo']);assert.equal(deck.storage.writes.length,0);
  const prior=makeDeck({wishes:new Set(['a']),reviews:[{itemId:'a',decision:'like',beforeWanted:true,changedWish:false,reviewId:'prior'}]});
  await prior.button('Вернуть').props.onClick();await prior.pump();assert(prior.props.wishes.has('a'));
  const skip=makeDeck();await skip.button('Пропустить').props.onClick();await skip.pump();assert.equal(skip.props.reviews[0].decision,'skip');
  await skip.button('Вернуть').props.onClick();await skip.pump();assert.equal(skip.props.reviews.length,0);assert.equal(skip.props.wishes.size,0);
  pass('Both decisions and exact undo use the server adapter; undo preserves a pre-existing wish and browser history is never written');

  for(const [firstChoice,staleChoice,removeWish] of [['Пропустить','Хочу',false],['Хочу','Пропустить',false],['Хочу','Хочу',true]]){
    const first=makeDeck();
    // The second session still shows its initial, pre-mutation state.
    const stale=makeDeck({onReviewAction:async command=>{
      const result=first.commit(command);
      stale.setProps({reviews:result.reviews,wishes:new Set(result.wishes)});
      return result;
    }});
    await first.button(firstChoice).props.onClick();await first.pump();
    if(removeWish)first.setProps({wishes:new Set()});
    const authoritative=plain(first.props.reviews);
    assert(stale.photo().props['aria-label'].startsWith('Camera A.'));
    await stale.button(staleChoice).props.onClick();await stale.pump();
    assert.deepEqual(plain(stale.props.reviews),authoritative);
    assert.deepEqual([...stale.props.wishes],[...first.props.wishes]);
    assert(stale.photo().props['aria-label'].startsWith('Camera B.'));
    const live=stale.nodes().find(node=>node.props['aria-live']==='polite');
    assert.equal(stale.content(live),'Уже просмотрено');
  }
  pass('Two sessions choosing the same item announce only the authoritative decision, never a rejected or superseded choice');

  for(const decision of ['Пропустить','Хочу']){
    let attempts=0;
    const deck=makeDeck({registered:false,onBeforeDecision:async()=>{attempts++;return false;}});
    await deck.button(decision).props.onClick();await deck.pump();
    assert.equal(attempts,1);assert.equal(deck.calls.review.length,0);assert.deepEqual(deck.storage.snapshot(),{});
    assert(deck.photo().props['aria-label'].startsWith('Camera A.'));
  }
  const missingGate=makeDeck({registered:false,onBeforeDecision:undefined});
  await missingGate.button('Пропустить').props.onClick();await missingGate.pump();assert.equal(missingGate.calls.review.length,0);
  const notBoolean=makeDeck({registered:false,onBeforeDecision:async()=>'yes'});
  await notBoolean.button('Хочу').props.onClick();await notBoolean.pump();assert.equal(notBoolean.calls.review.length,0);
  pass('Actual deck gates both choices; canceled, absent and non-true authorization leave data and the current card unchanged');

  const permit=deferred();let gateCalls=0;
  const registering=makeDeck({registered:false,deckKey:'guest',onBeforeDecision:()=>{gateCalls++;return permit.promise;}});
  const choose=registering.button('Хочу').props.onClick();registering.render();
  assert.equal(registering.photo().props.disabled,true);
  await registering.button('Пропустить').props.onClick();assert.equal(gateCalls,1);assert.equal(registering.calls.review.length,0);
  registering.setProps({registered:true,deckKey:'registered-new-user',wishes:new Set(),reviews:[]});
  permit.resolve(true);await choose;await registering.pump();
  assert.equal(registering.calls.review.length,1);assert.equal(registering.props.reviews[0].itemId,'a');
  assert.deepEqual(registering.storage.snapshot(),{});assert(registering.photo().props['aria-label'].startsWith('Camera B.'));
  pass('Registration resumes the original choice once under the new identity; duplicate choice while waiting is blocked');

  const failed=makeDeck({onReviewAction:async()=>false});
  for(const decision of ['Хочу','Пропустить']){
    await failed.button(decision).props.onClick();await failed.pump();
    assert(failed.photo().props['aria-label'].startsWith('Camera A.'));assert.equal(failed.props.reviews.length,0);
    assert(failed.nodes().some(n=>n.props.role==='alert'));
  }
  failed.setProps({onReviewAction:async command=>failed.commit(command)});
  await failed.button('Хочу').props.onClick();await failed.pump();assert(failed.photo().props['aria-label'].startsWith('Camera B.'));
  failed.setProps({onReviewAction:async()=>false});await failed.button('Вернуть').props.onClick();await failed.pump();
  assert(failed.photo().props['aria-label'].startsWith('Camera B.'));assert.equal(failed.props.reviews.length,1);
  failed.setProps({onReviewAction:async command=>failed.commit(command)});await failed.button('Вернуть').props.onClick();await failed.pump();
  assert(failed.photo().props['aria-label'].startsWith('Camera A.'));assert(!failed.props.wishes.has('a'));
  pass('Actual deck retains the card on save failure for either choice; failed undo remains retryable and successful undo restores it');

  const saving=deferred();let saveStarted=false;
  const changing=makeDeck({deckKey:'account-one',onReviewAction:()=>{saveStarted=true;return saving.promise;}});
  const pending=changing.button('Хочу').props.onClick();await changing.pump();assert(saveStarted);
  changing.setProps({deckKey:'account-two',wishes:new Set(),reviews:[],filterKey:'photo-b',items:[{id:'b',title:'Camera B',category:'photo'}]});
  saving.resolve({reviews:[{itemId:'a',decision:'like',reviewId:'old-account-result'}],wishes:['a']});await pending;await changing.pump();assert.equal(changing.props.reviews.length,0);assert.deepEqual(changing.storage.snapshot(),{});
  assert(changing.photo().props['aria-label'].startsWith('Camera B.'));
  pass('A late save response cannot advance another account or filter; only the authoritative review prop changes a queue');

  const migrationKey='swapcircle_v29_review:existing';
  const legacy=[{itemId:'a',decision:'skip'}];
  const migrated=makeDeck({deckKey:'existing'},{[migrationKey]:JSON.stringify(legacy)});
  await migrated.pump();assert.equal(migrated.props.reviews[0].itemId,'a');assert.equal(migrated.storage.getItem(migrationKey),null);
  assert.equal(migrated.calls.review.filter(c=>c.type==='swipeImport').length,1);
  const rejected=makeDeck({deckKey:'existing',onReviewAction:async()=>false},{[migrationKey]:JSON.stringify(legacy)});
  await rejected.pump();assert.equal(rejected.storage.getItem(migrationKey),JSON.stringify(legacy));
  rejected.setProps({onReviewAction:async command=>rejected.commit(command)});await rejected.button('Попробовать снова').props.onClick();await rejected.pump();
  assert.equal(rejected.storage.getItem(migrationKey),null);assert.equal(rejected.props.reviews.length,1);
  pass('Legacy local history is imported once, retained on failure and deleted only after the server acknowledges it');

  const gestureDeck=makeDeck({onBeforeDecision:async()=>false});
  const surface={clientWidth:320,setPointerCapture(){}};
  const event=(x,y,extra={})=>({pointerId:1,button:0,isPrimary:true,clientX:x,clientY:y,currentTarget:surface,cancelable:true,preventDefault(){},...extra});
  gestureDeck.photo().props.onPointerDown(event(0,0));gestureDeck.photo().props.onPointerMove(event(10,120));
  gestureDeck.photo().props.onPointerUp(event(12,140));await gestureDeck.pump();assert.equal(gestureDeck.calls.review.length,0);
  gestureDeck.photo().props.onPointerDown(event(0,0));gestureDeck.photo().props.onPointerMove(event(100,8));
  gestureDeck.photo().props.onPointerCancel();gestureDeck.photo().props.onPointerUp(event(110,8));gestureDeck.photo().props.onClick();await gestureDeck.pump();
  assert.equal(gestureDeck.calls.open.length,0);assert.equal(gestureDeck.storage.writes.length,0);
  let repeatGates=0;
  const keyboard=makeDeck({onBeforeDecision:async()=>{repeatGates++;return false;}});
  keyboard.photo().props.onKeyDown({key:'ArrowRight',repeat:true,preventDefault(){}});await keyboard.pump();assert.equal(repeatGates,0);
  keyboard.photo().props.onKeyDown({key:'ArrowRight',repeat:false,preventDefault(){}});await keyboard.pump();assert.equal(repeatGates,1);
  pass('Actual pointer cancellation and vertical gesture do not choose; drag does not leak a detail click; held keys do not repeat choices');
}

async function swipeResumeChecks(){
  for(const decision of ['like','skip']){
    const handled=[],resume={itemId:'b',decision,nonce:'return-'+decision};
    const deck=makeDeck({resumeDecision:resume,onResumeHandled:nonce=>handled.push(nonce)});
    await deck.pump();assert.deepEqual(handled,[resume.nonce]);assert.equal(deck.calls.gate.length,1);
    assert.deepEqual(deck.calls.review,[{type:'swipe',itemId:'b',decision,nonce:resume.nonce}]);
    assert.equal(deck.props.reviews[0].resumeNonce,resume.nonce);
    assert(deck.photo().props['aria-label'].startsWith('Camera A.'));
    deck.setProps({resumeDecision:{...resume}});await deck.pump();assert.equal(deck.calls.review.length,1);
    const remount=makeDeck({resumeDecision:resume,reviews:deck.props.reviews,wishes:deck.props.wishes,onResumeHandled:nonce=>handled.push(nonce)});
    await remount.pump();assert.equal(remount.calls.review.length,0);assert.equal(remount.storage.writes.length,0);
  }
  pass('Provider-return replay targets the original item once; a server receipt survives device/reload without another action');

  for(const permit of [false,'yes',undefined]){
    let acknowledged=0;
    const denied=makeDeck({resumeDecision:{itemId:'b',decision:'skip',nonce:'denied'},onBeforeDecision:permit===undefined?undefined:async()=>permit,onResumeHandled:()=>acknowledged++});
    await denied.pump();assert.equal(acknowledged,0);assert.equal(denied.calls.review.length,0);assert.deepEqual(denied.storage.snapshot(),{});
    assert(denied.photo().props['aria-label'].startsWith('Camera A.'));
  }
  pass('A replay still requires strict authorization; denial or a missing gate neither chooses a card nor acknowledges completion');

  let attempts=0,acknowledged=0;
  const resume={itemId:'b',decision:'like',nonce:'retry-original'};
  const failure=makeDeck({resumeDecision:resume,onReviewAction:async()=>{attempts++;return false;},onResumeHandled:()=>acknowledged++});
  await failure.pump();assert.equal(attempts,1);assert.equal(acknowledged,0);assert.equal(failure.props.reviews.length,0);
  assert(failure.photo().props['aria-label'].startsWith('Camera B.'));
  failure.setProps({resumeDecision:{...resume}});await failure.pump();assert.equal(attempts,1);
  failure.setProps({onReviewAction:async command=>{attempts++;return failure.commit(command);}});
  await failure.button('Хочу').props.onClick();await failure.pump();assert.equal(attempts,2);assert.equal(acknowledged,1);
  assert.equal(failure.props.reviews[0].resumeNonce,resume.nonce);
  const callbackFailure=makeDeck({resumeDecision:resume,onResumeHandled:()=>{throw Error('Parent transition failed');}});
  await callbackFailure.pump();assert.equal(callbackFailure.calls.review.length,1);
  let retriedCallback=0;
  const restored=makeDeck({resumeDecision:resume,reviews:callbackFailure.props.reviews,wishes:callbackFailure.props.wishes,onResumeHandled:()=>retriedCallback++});
  await restored.pump();assert.equal(retriedCallback,1);assert.equal(restored.calls.review.length,0);
  pass('Failed replay keeps the original card available for explicit retry; a later parent-transition failure cannot duplicate an already committed action');

  const saving=deferred();let saveStarted=false;
  const late=makeDeck({deckKey:'old-account',resumeDecision:{itemId:'b',decision:'like',nonce:'slow-return'},onReviewAction:()=>{saveStarted=true;return saving.promise;},onResumeHandled(){}});
  await late.pump();assert(saveStarted);
  late.setProps({deckKey:'new-account',filterKey:'new-filter',items:[{id:'c',title:'Camera C',category:'photo'}],wishes:new Set(),reviews:[],resumeDecision:null});
  saving.resolve({reviews:[{itemId:'b',decision:'like',reviewId:'old-account-result'}],wishes:['b']});await late.pump();assert.equal(late.props.reviews.length,0);assert.deepEqual(late.storage.snapshot(),{});
  assert(late.photo().props['aria-label'].startsWith('Camera C.'));
  const permission=deferred();
  const switched=makeDeck({deckKey:'before-login',resumeDecision:{itemId:'b',decision:'skip',nonce:'changed-account'},onBeforeDecision:()=>permission.promise});
  switched.setProps({deckKey:'after-login',resumeDecision:null});permission.resolve(true);await switched.pump();
  assert.deepEqual(switched.storage.snapshot(),{});assert.equal(switched.calls.review.length,0);
  pass('Replay responses remain scoped to the account authorized for that intent; account and filter changes cannot write or advance the new deck');
}

function makeAuth(adapter,overrides={},fixture={}){
  const cells=[],effects=[],intervals=new Map(),storage=memoryStorage();
  let cursor=0,dirty=false,tree,now=Date.parse('2026-12-09T12:00:00Z'),timerId=0;
  const equal=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>Object.is(x,b[i]));
  const state=initial=>{const index=cursor++;if(!cells[index])cells[index]={value:typeof initial==='function'?initial():initial};return[cells[index].value,value=>{const next=typeof value==='function'?value(cells[index].value):value;if(!Object.is(next,cells[index].value)){cells[index].value=next;dirty=true;}}];};
  const ref=initial=>{const index=cursor++;if(!cells[index])cells[index]={current:initial};return cells[index];};
  const effect=(fn,deps)=>{const index=cursor++,previous=cells[index];if(previous&&deps&&equal(previous.deps,deps))return;cells[index]={deps,cleanup:previous?.cleanup};effects.push(()=>{cells[index].cleanup?.();cells[index].cleanup=fn();});};
  const h=(type,props,...children)=>({type,props:props||{},children});
  const props={language:'ru',onLanguage(){},initialIntent:'signup',auth:adapter,onCancel(){},onComplete:async()=>true,...overrides};
  class TestDate extends Date{static now(){return now;}}
  const componentName=fixture.component||'sc29Auth';
  const Auth=moduleFunctions(fixture.file||'auth.js',[componentName],{
    console,Array,Object,Map,Set,JSON,Promise,Date:TestDate,Math,localStorage:storage,requestAnimationFrame:fn=>{fn();return 1;},
    setInterval:fn=>{const id=++timerId;intervals.set(id,fn);return id;},clearInterval:id=>intervals.delete(id),
    document:{documentElement:{},addEventListener(){},removeEventListener(){}},window:{addEventListener(){},removeEventListener(){}},
    w:{useState:state,useRef:ref,useEffect:effect,useLayoutEffect:effect,useId:()=>{const index=cursor++;if(!cells[index])cells[index]={id:'auth-test-'+index};return cells[index].id;},Fragment:'fragment'},
    scH:h,sc28Icon(){},sc28HeroArt(){},sc8Remote:fixture.remote===true,...fixture.globals
  })[componentName];
  function render(){let limit=12;do{dirty=false;cursor=0;tree=Auth(props);while(effects.length)effects.shift()();assert(--limit>0,'Auth effects settle');}while(dirty);return tree;}
  function nodes(value=tree){const list=[];function visit(node){if(!node||typeof node!=='object')return;if(Array.isArray(node)){node.forEach(visit);return;}list.push(node);visit(node.children);}visit(value);return list;}
  const content=node=>node==null||typeof node==='boolean'?'':typeof node==='string'||typeof node==='number'?String(node):Array.isArray(node)?node.map(content).join(''):content(node.children);
  function input(name){const node=nodes().find(n=>n.type==='input'&&n.props.name===name);assert(node,'Auth input exists: '+name);return node;}
  function button(label){const node=nodes().find(n=>n.type==='button'&&content(n)===label);assert(node,'Auth button exists: '+label);return node;}
  function form(){const node=nodes().find(n=>n.type==='form');assert(node,'An auth form exists');return node;}
  async function pump(turns=12){for(let i=0;i<turns;i++){await Promise.resolve();render();}}
  function fill(name,value){input(name).props.onChange({target:{value}});render();}
  function submit(){form().props.onSubmit({preventDefault(){}});render();}
  render();
  return {render,pump,input,button,nodes,content,form,fill,submit,storage,props,get step(){return tree.props['data-auth-step'];},get tree(){return tree;},advance(ms){now+=ms;for(const fn of intervals.values())fn();render();}};
}

async function authChecks(){
  const {sc29AuthProviderHref:href}=moduleFunctions('auth.js',['sc29AuthProviderHref']);
  assert.equal(href('/signin-with-chatgpt?return_to=%2F'),'/signin-with-chatgpt?return_to=%2F');
  for(const value of ['https://example.com/signin-with-chatgpt','//example.test/signin-with-chatgpt','javascript:alert(1)','/signin-with-chatgpt/other'])assert.equal(href(value),null);
  let nativeCreates=0,cancels=0;const intents=[];
  const anonymous=makeAuth({session:{authenticated:false},signInHref:'/signin-with-chatgpt?return_to=%2F',onIntentChange:intent=>intents.push(intent),createProfile:async()=>{nativeCreates++;}},{onCancel:()=>cancels++});
  assert.equal(anonymous.step,'provider');
  const link=anonymous.nodes().find(n=>n.type==='a');assert(link);assert.equal(link.props.target,'_top');
  assert.equal(link.props.href,'/signin-with-chatgpt?return_to=%2F');
  assert(!anonymous.nodes().some(n=>n.type==='input'));
  assert(!anonymous.nodes().some(n=>n.type==='button'&&['Войти','Регистрация'].includes(anonymous.content(n))),'No fake log-in/sign-up toggle');
  assert(anonymous.nodes().some(n=>n.props?.className==='sc29-auth-privacy'),'Sign-in explains what is stored');
  assert.equal(anonymous.tree.props['data-auth-intent'],'signup');
  anonymous.nodes().find(n=>n.type==='a').props.onClick();assert.equal(intents.at(-1),'signup');
  const returning=makeAuth({session:{authenticated:false},signInHref:'/signin-with-chatgpt?return_to=%2F',onIntentChange:intent=>intents.push(intent)},{initialIntent:'login'});
  assert.equal(returning.tree.props['data-auth-intent'],'login');
  returning.nodes().find(n=>n.type==='a').props.onClick();assert.equal(intents.at(-1),'login');
  anonymous.button('К находкам').props.onClick();assert.equal(cancels,1);assert.equal(nativeCreates,0);
  const unavailable=makeAuth({session:{authenticated:false},signInHref:'/unknown'});
  assert(!unavailable.nodes().some(n=>n.type==='a'));assert(unavailable.nodes().some(n=>n.props.role==='alert'));
  pass('Native provider links preserve registration intent, reject invalid destinations and do not simulate email verification');

  const result=deferred(),nativeValues=[];let complete=0,failOpen=true;
  const native=makeAuth({session:{authenticated:true,name:'Native name'},signOutHref:'/signout-with-chatgpt?return_to=%2F',createProfile:async value=>{nativeCreates++;nativeValues.push(value);if(nativeCreates===1)return result.promise;return {id:'native-profile'};}},{onComplete:async()=>{complete++;return !failOpen;}});
  assert.equal(native.step,'profile');assert.equal(native.input('name').props.value,'Native name');assert.equal(nativeCreates,0);
  assert(!native.nodes().some(n=>n.type==='input'&&['email','code','city'].includes(n.props.name)));
  const switchAccount=native.nodes().find(n=>n.type==='a');assert(switchAccount);assert.equal(switchAccount.props.target,'_top');
  assert.equal(switchAccount.props.href,'/signout-with-chatgpt?return_to=%2F');assert.equal(native.content(switchAccount),'Сменить аккаунт');
  native.fill('name','  ');native.submit();await native.pump();assert.equal(nativeCreates,0);
  native.fill('name','x'.repeat(61));native.submit();await native.pump();assert.equal(nativeCreates,0);
  native.fill('name',' Mila ');native.submit();native.submit();await native.pump();
  assert.equal(nativeCreates,1);assert.equal(native.step,'profile');
  result.reject(Object.assign(Error('network'),{code:'network'}));await native.pump();
  assert.equal(native.step,'profile');assert.equal(native.input('name').props.value,' Mila ');assert(native.nodes().some(n=>n.props.role==='alert'));assert.equal(complete,0);
  native.submit();await native.pump();assert.equal(native.step,'complete');assert.equal(nativeCreates,2);
  assert.deepEqual(plain(nativeValues),[{name:'Mila'},{name:'Mila'}]);assert.equal(complete,1);
  assert(native.content(native.tree).includes('Профиль сохранён, но открыть приложение не удалось.'));
  failOpen=false;native.submit();native.submit();await native.pump();
  assert.equal(nativeCreates,2);assert.equal(complete,2);assert.deepEqual(native.storage.snapshot(),{});
  pass('Hosted profile creation is explicit and single-flight; errors retain details and reopening retries do not duplicate registration');
}

async function accountChecks(){
  const calls=[];
  const guest=makeAuth(null,{language:'ru',onRegister:()=>calls.push('signup'),onLogin:()=>calls.push('login'),onBrowse:()=>calls.push('browse')},{file:'account.js',component:'sc29GuestProfile'});
  assert.equal(guest.tree.props['data-account-state'],'guest');
  guest.button('Создать профиль').props.onClick();guest.button('Войти').props.onClick();guest.button('К находкам').props.onClick();
  assert.deepEqual(calls,['signup','login','browse']);
  const settings=makeAuth(null,{language:'ru',guest:true,registered:false,person:{name:'Demo Ana'},profile:null,onRegister:()=>calls.push('signup-settings')},{file:'account.js',component:'sc28Settings'});
  assert.equal(settings.tree.props['data-account-state'],'guest');
  assert(!settings.content(settings.tree).includes('Demo Ana'));
  assert(!settings.nodes().some(n=>n.type==='button'&&settings.content(n)==='Выйти'));
  settings.button('Создать профиль').props.onClick();assert.equal(calls.at(-1),'signup-settings');
  assert.deepEqual(settings.storage.snapshot(),{});
  pass('Guest account and settings expose registration/sign-in without showing the previous demo identity or a misleading sign-out action');

  const native=makeAuth(null,{language:'ru',registered:true,authenticated:true,guest:false,profile:{name:'Native Mila'},signOutHref:'/signout-with-chatgpt?return_to=%2F',onLogout:()=>{throw Error('Native sign-out is the provider link');}},{file:'account.js',component:'sc28Settings',remote:true});
  const link=native.nodes().find(n=>n.type==='a');assert(link);assert.equal(link.props.target,'_top');assert.equal(link.props.href,'/signout-with-chatgpt?return_to=%2F');assert.equal(link.props.onClick,undefined);
  assert(native.content(native.tree).includes('Выход не удалит ваши вещи и обмены.'));
  const pendingProfile=makeAuth(null,{language:'ru',registered:false,authenticated:true,profile:null,signOutHref:'/signout-with-chatgpt?return_to=%2F',onRegister(){}},{file:'account.js',component:'sc28Settings',remote:true});
  assert.equal(pendingProfile.nodes().find(n=>n.type==='a')?.props.target,'_top');
  assert(pendingProfile.nodes().some(n=>n.type==='button'&&pendingProfile.content(n)==='Создать профиль'));
  pass('Settings preserve data across sign-out and allow an authenticated user to switch accounts before creating a swap profile');

  let nativeSaves=0;
  const profile=makeAuth(null,{language:'ru',profile:{name:'Native Mila',city:''},person:{name:'Demo Ana',locationNote:'Legacy city'},guest:false,onSave:async()=>{nativeSaves++;return true;},onSettings(){},onNavigate(){}},{file:'account.js',component:'sc28Profile',remote:true});
  assert(profile.content(profile.tree).includes('Native Mila'));assert(!profile.content(profile.tree).includes('Legacy city'));assert(!profile.content(profile.tree).includes('Demo Ana'));
  profile.button('Изменить имя').props.onClick();profile.render();
  const editor=profile.nodes().find(n=>n.type?.name==='sc28ProfileEditor');assert(editor);assert.deepEqual(plain(editor.props.value),{name:'Native Mila'});
  editor.props.onCancel();profile.render();assert(profile.button('Изменить имя'));assert.equal(nativeSaves,0);
  const legacy=makeAuth(null,{language:'ru',person:{name:'Legacy member',locationNote:'Legacy city'},guest:false,onSave:async()=>true,onSettings(){},onNavigate(){}},{file:'account.js',component:'sc28Profile',remote:true});
  assert(legacy.content(legacy.tree).includes('Legacy member'));assert(!legacy.nodes().some(n=>n.type==='button'&&legacy.content(n)==='Изменить имя'));
  let fail=true,done=0;const values=[];
  const editing=makeAuth(null,{language:'ru',value:{name:'Native Mila',city:''},onSave:async value=>{values.push(value);return !fail;},onDone:()=>done++,onCancel(){}},{file:'account.js',component:'sc28ProfileEditor',remote:true});
  assert(!editing.nodes().some(n=>n.type==='input'&&n.props.name==='city'),'No city field: SwapCircle is UDG-only');
  editing.fill('name',' Mila Nova ');editing.submit();await editing.pump();
  assert.equal(done,0);assert(editing.nodes().some(n=>n.props.role==='alert'));assert.equal(editing.input('name').props.value,' Mila Nova ');
  fail=false;editing.submit();await editing.pump();assert.equal(done,1);assert.deepEqual(plain(values),[{name:'Mila Nova'},{name:'Mila Nova'}]);
  const emptyName=makeAuth(null,{language:'ru',registered:true,guest:false,profile:{name:'',city:''},person:{name:'Demo Ana'},onLogout:async()=>true},{file:'account.js',component:'sc28Settings',remote:true});
  assert(!emptyName.content(emptyName.tree).includes('Demo Ana'));
  pass('Native profiles can edit through their save adapter without inheriting demo name/city; cancel and failed saves preserve the current values');
}

async function cancellationPresentationChecks(){
  const item={id:'cancel-camera',title:'Camera',category:'photo',ownerId:'someone-else',description:''};
  const globals={sc29UsePhone:()=>false,sc29ReadMobileView:()=> 'grid',sc29ResumeReview:()=>null,sc29SaveMobileView(){},gd:()=>[],xd:['photo'],ad:{ru:{categories:{photo:'Фото'},conditions:{}}}};
  for(const action of ['catalog-wish','detail-wish','detail-exchange']){
    let outcome=null,calls=0;
    const callback=async id=>{assert.equal(id,item.id);calls++;if(outcome instanceof Error)throw outcome;return outcome;};
    const view=makeAuth(null,{language:'ru',item,items:[item],allItems:[item],activeParticipantId:'guest',wishes:new Set(),own:false,liked:false,onWish:callback,onExchange:callback,onOpen(){},onBack(){},onQuery(){},onCategory(){}},{file:'catalog.js',component:action==='catalog-wish'?'sc28Catalog':'sc28Detail',globals});
    const trigger=()=>action==='catalog-wish'?view.nodes().find(n=>n.type?.name==='sc28CatalogCard').props.onWish(item.id):view.button(action==='detail-wish'?'В «Хочу»':'Хочу обменяться').props.onClick();
    for(const result of [null,false,null,new Error('network'),null]){
      outcome=result;await trigger();await view.pump();
      const alerts=view.nodes().filter(n=>n.props.role==='alert');
      assert.equal(alerts.length,result===null?0:1,action+': cancellation is quiet; a failed save remains an error');
      if(result!==null)assert(view.content(alerts[0]).includes('Не удалось обновить выбор'));
      if(action==='catalog-wish'){
        const card=view.nodes().find(n=>n.type?.name==='sc28CatalogCard');assert.equal(card.props.liked,false);assert.equal(card.props.pending,false);
      }else{
        const save=view.button('В «Хочу»');assert.equal(save.props['aria-pressed'],false);assert.equal(save.props.disabled,false);
      }
    }
    assert.equal(calls,5);assert.deepEqual(view.storage.snapshot(),{});
  }
  pass('Actual grid and detail presentation treat deliberate cancellation as quiet, keep the item unchecked, and still show real false/throw save failures');
}

let appFixture;
function makeApp({hash='',storage:initialStorage={},session:initialSession={},authenticated=false,registered=false,serverRoom=null}={}){
  // The actual app/room controller and original route parser run here. Child
  // presentation components are opaque nodes; this is not browser-layout QA.
  if(!appFixture){
    const seed=JSON.parse(fs.readFileSync(path.join(root,'tests/fixtures/room.json'),'utf8'));
    const routes=readTestFunctions('runtime.js',['sc7Route','sc26RouteForItems']);
    appFixture={seed,engine:exchangeEngine,routes,
      words:moduleFunctions('base.js',['sc28ShellCopy'],{$u:seed}).sc28ShellCopy};
  }
  const storage=memoryStorage(initialStorage),session=memoryStorage(initialSession),cells=[],effects=[],frames=[],listeners=new Map();
  let cursor=0,dirty=false,tree,timer=0;
  const location={pathname:'/acceptance.html',search:'',hash,reload(){throw Error('Unexpected reload during hosted controller acceptance');}};
  const entries=[{state:null,url:location.pathname+hash}];let historyIndex=0;
  const applyUrl=value=>{const next=new URL(value,'https://fixture.invalid');location.pathname=next.pathname;location.search=next.search;location.hash=next.hash;};
  const fire=name=>{for(const fn of [...(listeners.get(name)||[])])fn();};
  const history={state:null,pushState(state,title,url){this.state=state;entries.splice(++historyIndex,entries.length,{state,url});applyUrl(url);},replaceState(state,title,url){this.state=state;entries[historyIndex]={state,url};applyUrl(url);},back(){if(historyIndex){const entry=entries[--historyIndex];this.state=entry.state;applyUrl(entry.url);fire('popstate');}}};
  const equal=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((value,i)=>Object.is(value,b[i]));
  const state=initial=>{const index=cursor++;if(!cells[index])cells[index]={value:typeof initial==='function'?initial():initial};return[cells[index].value,value=>{const next=typeof value==='function'?value(cells[index].value):value;if(!Object.is(next,cells[index].value)){cells[index].value=next;dirty=true;}}];};
  const ref=initial=>{const index=cursor++;if(!cells[index])cells[index]={current:initial};return cells[index];};
  const effect=(fn,deps)=>{const index=cursor++,previous=cells[index];if(previous&&deps&&equal(previous.deps,deps))return;cells[index]={deps,cleanup:previous?.cleanup};effects.push(()=>{cells[index].cleanup?.();cells[index].cleanup=fn();});};
  const memo=(fn,deps)=>{const index=cursor++,previous=cells[index];if(!previous||!equal(previous.deps,deps))cells[index]={deps,value:fn()};return cells[index].value;};
  const h=(type,props,...children)=>({type,props:props||{},children});
  const browser={__SC28_STORAGE_KEY__:'acceptance-v29',scrollY:0,scrollTo(){},addEventListener(name,fn){if(!listeners.has(name))listeners.set(name,new Set());listeners.get(name).add(fn);},removeEventListener(name,fn){listeners.get(name)?.delete(fn);}};
  const engine=appFixture.engine,seed=structuredClone(appFixture.seed);
  const memberId='member-test',calls=[];
  let revision=0,failRegistration=false,failRefresh=false,viewer={authenticated:authenticated||registered,registered,name:authenticated||registered?'Mila':'',profile:registered?{id:memberId,name:'Mila',city:''}:null};
  let room=serverRoom?structuredClone(serverRoom):engine.migrate(seed[0]);
  function attachMember(name){room={...room,participants:room.participants.some(p=>p.id===memberId)?room.participants:[...room.participants,{id:memberId,name}],activeParticipantId:memberId,wishesByOwner:{...room.wishesByOwner,[memberId]:room.wishesByOwner[memberId]||[]}};}
  if(registered)attachMember('Mila');else room={...room,activeParticipantId:'guest'};
  function snapshot(){return {room:{...structuredClone(room),serverProposals:viewer.registered?engine.proposals(room):[]},viewer:structuredClone(viewer),version:String(revision)};}
  const initialState=snapshot();
  async function request(path,body){
    calls.push({path,body:body===undefined?undefined:plain(body)});
    if(path.startsWith('/api/state')){if(failRefresh)throw Object.assign(Error('network'),{code:'network'});return snapshot();}
    if(path==='/api/auth/profile'){
      if(failRegistration)throw Object.assign(Error('network'),{code:'network'});
      if(!viewer.authenticated)throw Error('Not authenticated');
      if(!viewer.registered){attachMember(body.name);viewer={authenticated:true,registered:true,name:body.name,profile:{id:memberId,name:body.name,city:''}};revision++;}
      return snapshot();
    }
    if(path==='/api/action'){
      assert(viewer.registered);room=engine.act(room,memberId,body);revision++;return snapshot();
    }
    throw Error('Unexpected API request: '+path);
  }
  const globals={console,Array,Object,Set,Map,JSON,Date,Math,Promise,URL,crypto:require('node:crypto').webcrypto,
    window:browser,document:{documentElement:{}},location,history,localStorage:storage,sessionStorage:session,
    setTimeout:()=>++timer,clearTimeout(){},setInterval:()=>++timer,clearInterval(){},requestAnimationFrame:fn=>{frames.push(fn);return frames.length;},
    w:{useState:state,useRef:ref,useEffect:effect,useLayoutEffect:effect,useMemo:memo,Fragment:'fragment'},scH:h,
    $u:seed,sc8:engine,sc8Remote:true,sc29Fetch:request,confirmedReviewOutcome,reviewState,Dd:'language',sc28ShellCopy:appFixture.words,
    scMigrateRoom:room=>engine.expire(engine.migrate(room)),sc8T:()=>({}),
    ld:p=>p,cd:item=>item,sc7Proposals:room=>engine.proposals(room),sc7Norm:value=>String(value||'').toLowerCase(),sc26Sort:items=>items,
    ad:Object.fromEntries(['ru','en','cnr','tr'].map(locale=>[locale,{categories:Object.fromEntries(seed[0].items.map(item=>[item.category,item.category]))}])),
    sc7Tabs:new Set(['all','liked','match','my','profile','settings'])
  };
  for(const name of ['sc28ItemForm','sc28Detail','sc29GuestProfile','sc28PendingExchange','sc28Swaps','sc28Profile','sc28Settings','sc28Catalog','sc28Header','sc28Navigation','sc28Icon','sc28Help','sc29Auth'])globals[name]=name;
  const context=vm.createContext(globals);
  vm.runInContext(appFixture.routes,context,{timeout:1000});
  const App=vm.runInContext(readTestModule('app.js')+'\nsc28App;',context,{timeout:1000});
  function render(){let limit=15;do{dirty=false;cursor=0;tree=App({initialState});while(effects.length)effects.shift()();assert(--limit>0,'Application effects settle');}while(dirty);return tree;}
  function nodes(value=tree){const list=[];function visit(node){if(!node||typeof node!=='object')return;if(Array.isArray(node)){node.forEach(visit);return;}list.push(node);visit(node.children);}visit(value);return list;}
  function find(name,required=true){const found=nodes().find(n=>n.type===name);if(required)assert(found,'Application component exists: '+name);return found;}
  async function pump(turns=12){for(let n=0;n<turns;n++){await Promise.resolve();render();const batch=frames.splice(0);for(const fn of batch)fn();}}
  render();
  return {storage,session,location,history,render,pump,nodes,find,calls,snapshot,memberId,failRegistration(value){failRegistration=value;},failRefresh(value){failRefresh=value;},authenticate(){viewer={authenticated:true,registered:false,name:'Mila',profile:null};fire('focus');},get tree(){return tree;}};
}

async function applicationChecks(){
  for(const operation of ['wish','add','exchange','like','skip']){
    const app=makeApp(),catalog=app.find('sc28Catalog');
    const promise=operation==='wish'?catalog.props.onWish('item-camera'):operation==='add'?catalog.props.onAdd():operation==='exchange'?catalog.props.onExchange():catalog.props.onBeforeDecision({decision:operation,itemId:'item-camera'});
    app.render();const gate=app.find('sc29Auth');
    assert.equal(gate.props.initialIntent,'signup');assert.equal(gate.props.auth.session.authenticated,false);
    assert.equal(app.find('sc28Catalog').props.wishes.size,0);
    assert(!app.calls.some(row=>row.body));
    gate.props.onCancel();await app.pump();const result=await promise;
    if(['wish','exchange'].includes(operation))assert.equal(result,null);
    if(['like','skip'].includes(operation))assert.equal(result,false);
    assert.equal(app.find('sc29Auth',false),undefined);assert.equal(app.find('sc28Catalog').props.wishes.size,0);
    assert.equal(app.location.hash,'');assert.equal(app.session.getItem('acceptance-v29:pending-auth'),null);
    assert(!app.calls.some(row=>row.body));
  }
  for(const tab of ['my','liked','match','profile']){
    const app=makeApp({hash:'#'+tab});assert(app.find('sc29GuestProfile'));assert.equal(app.find('sc28Swaps',false),undefined);assert.equal(app.find('sc28ItemForm',false),undefined);
  }
  pass('Hosted guest controller gates wish, add, exchange and swipe decisions; cancellation causes no mutation');

  const direct=makeApp({hash:'#my/new'});assert(direct.find('sc29Auth'));assert.equal(direct.find('sc28ItemForm',false),undefined);
  direct.find('sc29Auth').props.onCancel();await direct.pump();
  assert.equal(direct.find('sc29Auth',false),undefined);assert(!direct.location.hash.includes('/new'));
  const resumed=makeApp({hash:'#my/new',authenticated:true});
  await resumed.find('sc29Auth').props.auth.createProfile({name:'New owner'});resumed.render();
  const complete=resumed.find('sc29Auth').props.onComplete;
  const first=complete(),second=complete();await resumed.pump();assert.deepEqual(await Promise.all([first,second]),[true,true]);
  const form=resumed.find('sc28ItemForm');
  assert.equal(form.props.participantId,resumed.memberId);assert.equal(form.props.editingItem,null);
  assert.equal(resumed.calls.filter(row=>row.path==='/api/auth/profile').length,1);
  assert.equal(resumed.find('sc29Auth',false),undefined);
  pass('Direct add URL resumes once for newly registered provider account despite repeated completion callbacks');

  const app=makeApp({authenticated:true}),catalog=app.find('sc28Catalog');
  catalog.props.onQuery('camera');catalog.props.onCategory('');app.render();
  app.find('sc28Catalog').props.onOpen('item-camera');app.render();
  const pending=app.find('sc28Detail').props.onWish('item-camera');app.render();
  const gate=app.find('sc29Auth'),adapter=gate.props.auth;
  app.failRegistration(true);
  await assert.rejects(()=>adapter.createProfile({name:'Mila'}),error=>error.code==='network');
  app.render();assert(app.find('sc29Auth'));assert.equal(app.find('sc28Detail').props.liked,false);
  assert(!app.snapshot().viewer.registered);assert(!app.calls.some(row=>row.path==='/api/action'));
  app.failRegistration(false);
  await app.find('sc29Auth').props.auth.createProfile({name:'Mila'});app.render();
  const completion=app.find('sc29Auth').props.onComplete();await app.pump();assert.equal(await completion,true);assert.equal(await pending,true);await app.pump();
  const saved=app.snapshot().room;
  assert.deepEqual(plain(saved.wishesByOwner[app.memberId]),['item-camera']);
  assert.equal(app.calls.filter(row=>row.path==='/api/action').length,1);
  assert.equal(app.find('sc29Auth',false),undefined);assert.equal(app.find('sc28Detail').props.item.id,'item-camera');assert.equal(app.find('sc28Detail').props.liked,true);
  assert.equal(app.session.getItem('acceptance-v29:pending-auth'),null);
  app.find('sc28Detail').props.onBack();await app.pump();assert.equal(app.find('sc28Catalog').props.query,'camera');
  pass('Registration failure leaves hosted state unchanged; successful retry resumes one detail wish and preserves search context');

  for(const decision of ['like','skip']){
    const nonce='provider-return-'+decision,intent={type:'swipe',itemId:'item-camera',decision,nonce};
    const storedPending={createdAt:Date.now(),route:{tab:'all',detail:null,form:null,parent:false},query:'camera',category:'',intent,authIntent:'signup'};
    const restored=makeApp({hash:'#signup',registered:true,serverRoom:saved,session:{'acceptance-v29:pending-auth':JSON.stringify(storedPending)}});
    await restored.pump();const catalog=restored.find('sc28Catalog');
    assert.equal(restored.find('sc29Auth',false),undefined);assert.equal(catalog.props.query,'camera');
    assert.deepEqual(plain(catalog.props.resumeDecision),{itemId:'item-camera',decision,nonce});
    assert(!restored.calls.some(row=>row.body),'Only deck may write swipe result; returning account is already registered');
    catalog.props.onResumeHandled(nonce);restored.render();assert.equal(restored.find('sc28Catalog').props.resumeDecision,null);
    assert.equal(restored.session.getItem('acceptance-v29:pending-auth'),null);
  }
  pass('Provider-return replay restores both swipe intents once without creating another profile or issuing a duplicate action');
}

async function main(){
  await swipeChecks();
  await swipeResumeChecks();
  await authChecks();
  await accountChecks();
  await cancellationPresentationChecks();
  await applicationChecks();
  console.log('\n'+checks+' focused v29 acceptance groups passed.');
}
main().catch(error=>{console.error(error);process.exitCode=1;});
