import assert from 'node:assert/strict';
import test from 'node:test';
import { fixture } from './server-support.mjs';
import { createRoomController } from './room-controller-support.mjs';
import { getDraftSubmissionId, clearDraftSubmissionId } from '../frontend/submission.js';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { categoryId, conditionId, UNSPECIFIED_CONDITION } from '../server/catalog-ids.js';

const require = createRequire(import.meta.url);
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6mX8AAAAASUVORK5CYII=';
const command = (id, fields = {}) => ({ type: 'create', item: {
  id, title: 'Camera', description: 'A working camera', category: 'Electronics', condition: 'Good',
  code: id, imageUrls: [PNG], ...fields,
} });
const memoryStorage = () => {
  const data = new Map();
  return { getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value), removeItem: key => data.delete(key) };
};
const actorItems = (state, actor) => state.room.items.filter(item => item.ownerId === actor);

test('draft identity is durably scoped by member, survives remount, and changes only after successful cleanup', () => {
  const storage = memoryStorage();
  const key = 'member-one:new';
  const first = getDraftSubmissionId(key, storage);
  assert.equal(getDraftSubmissionId(key, storage), first);
  assert.notEqual(getDraftSubmissionId('member-two:new', storage), first);
  assert(clearDraftSubmissionId(key, storage));
  assert.notEqual(getDraftSubmissionId(key, storage), first);
  assert.throws(() => getDraftSubmissionId('blocked:new', { getItem: () => null, setItem() { throw new Error('quota'); } }), /quota/);
});

test('exact creation replay returns the durable listing without another revision or media write; changed payload is a conflict', async t => {
  const f = fixture(t);
  const member = (await f.register('alice')).payload.viewer.profile.id;
  const id = getDraftSubmissionId('member:new', memoryStorage());
  const request = command(id);
  const published = await f.post('/api/action', 'alice', request);
  assert.equal(published.status, 200);
  const writes = f.BUCKET.puts;
  const repeated = await f.post('/api/action', 'alice', request);
  assert.equal(repeated.status, 200);
  assert.equal(repeated.payload.version, published.payload.version);
  assert.deepEqual(actorItems(repeated.payload, member), actorItems(published.payload, member));
  assert.equal(f.BUCKET.puts, writes);
  const changed = await f.post('/api/action', 'alice', command(id, { title: 'Changed title' }));
  assert.equal(changed.status, 409);
  assert.equal(changed.payload.error, 'submission_conflict');
  const changedPhotos = await f.post('/api/action', 'alice', command(id, { imageUrls: [PNG, PNG] }));
  assert.equal(changedPhotos.status, 409);
  assert.equal(changedPhotos.payload.error, 'submission_conflict');
  assert.equal(f.BUCKET.puts, writes);
  const state = (await f.call('/api/state', { user: 'alice' })).payload;
  assert.equal(state.version, published.payload.version);
  assert.equal(actorItems(state, member).length, 1);
  assert.equal(actorItems(state, member)[0].title, 'Camera');
  const edited = await f.post('/api/action', 'alice', { type: 'edit', itemId: id, item: request.item ? { ...request.item, title: 'Edited normally' } : null });
  assert.equal(edited.status, 200);
  assert.equal(actorItems(edited.payload, member).length, 1);
  assert.equal(actorItems(edited.payload, member)[0].title, 'Edited normally');
  const stale = await f.post('/api/action', 'alice', request);
  assert.equal(stale.payload.error, 'submission_conflict');
});

test('parallel retries with the same draft identity create exactly one listing', async t => {
  const f = fixture(t);
  const member = (await f.register('alice')).payload.viewer.profile.id;
  const id = getDraftSubmissionId('member:new', memoryStorage());
  const [a,b] = await Promise.all([f.post('/api/action','alice',command(id)),f.post('/api/action','alice',command(id))]);
  assert.equal(a.status, 200);assert.equal(b.status, 200);
  assert.equal(a.payload.version, b.payload.version);
  assert.equal(actorItems((await f.call('/api/state',{user:'alice'})).payload,member).length,1);
});

test('lost create response is reconciled by the actual client room controller and exact server replay', async t => {
  const f = fixture(t);
  const initial = (await f.register('alice')).payload, actor = initial.viewer.profile.id;
  const id = getDraftSubmissionId('member:new', memoryStorage());
  let posts=0, gets=0;
  const client = createRoomController(initial, async (path, body) => {
    if (path === '/api/action') {
      const result = await f.post(path, 'alice', body);
      assert.equal(result.status, 200);
      if (++posts === 1) throw Object.assign(new Error('lost response'), { code:'network' });
      return result.payload;
    }
    gets++;
    return (await f.call(path, {user:'alice'})).payload;
  });
  assert.equal(await client.render().action(command(id)), true);
  assert.equal(posts,2);assert.equal(gets,1);
  assert.equal(client.messages.length,0);
  assert.equal(actorItems((await f.call('/api/state',{user:'alice'})).payload,actor).length,1);
  assert.equal(f.BUCKET.puts,1);
});

test('lost response and unavailable refresh preserve creation identity across reopen; a changed draft cannot silently update it', async t => {
  const f = fixture(t), storage = memoryStorage(), key='member:new';
  const initial = (await f.register('alice')).payload, actor = initial.viewer.profile.id;
  const id = getDraftSubmissionId(key, storage);
  const failed = createRoomController(initial, async (path, body) => {
    if (path === '/api/action') assert.equal((await f.post(path,'alice',body)).status,200);
    throw Object.assign(new Error('network'), {code:'network'});
  });
  assert.equal(await failed.render().action(command(id)),false);
  const latest = (await f.call('/api/state',{user:'alice'})).payload;
  const retryId = getDraftSubmissionId(key, storage);
  assert.equal(retryId,id);
  const retry = createRoomController(latest, async (path, body) => {
    const r = path==='/api/action' ? await f.post(path,'alice',body) : await f.call(path,{user:'alice'});
    if(r.status!==200) throw Object.assign(new Error(r.payload.error),{code:r.payload.error});
    return r.payload;
  });
  await assert.rejects(retry.render().action(command(retryId,{title:'New contents'})),err=>err.code==='submission_conflict');
  assert.equal(await retry.render().action(command(retryId)),true);
  assert.equal(actorItems((await f.call('/api/state',{user:'alice'})).payload,actor).length,1);
  assert(clearDraftSubmissionId(key,storage));
});

test('actual listing form uses the same durable create ID after remount and does not consume it on edit', async () => {
  const { readTestModule } = require('../frontend/test-source.cjs');
  const { gd, ad, xd, Sd, sc27FormCopy } = await import('../frontend/runtime.js');
  const storage = memoryStorage(), draftKey='member:new', editKey='member:existing';
  const category = xd[0], condition = Sd[0];
  const validDraft = { title:'Camera', description:'Hello', category, condition, photos:[PNG], _sc28Step:2 };
  const drafts = new Map([[draftKey, validDraft], [editKey, validDraft]]);
  const submissions = [];
  let success=false;
  function mount(key, editingItem=null) {
    const w = {
      useState: initial => [typeof initial === 'function' ? initial() : initial, () => {}],
      useRef: current => ({current}), useMemo: compute => compute(), useId: () => 'fixture',
      useEffect() {}, useLayoutEffect() {},
    };
    const scH=(type,props,...children)=>({type,props:props||{},children});
    const Form = vm.runInNewContext(readTestModule('form.js')+'\nsc28ItemFormBody;', {
      w, scH, gd, ad, xd, Sd, sc27FormCopy, sc28Icon(){}, x:v=>v, categoryId, conditionId, UNSPECIFIED_CONDITION,
      sc7ReadDraft:k=>drafts.get(k), sc7WriteDraft:(k,v)=>{drafts.set(k,v);return true;},
      sc7DeleteDraft:k=>{drafts.delete(k);return true;},
      getDraftSubmissionId:k=>getDraftSubmissionId(k,storage), clearDraftSubmissionId:k=>clearDraftSubmissionId(k,storage),
    });
    const tree = Form({language:'en',participantId:'member',editingItem,draftKey:key,onBack(){},onSave:async value=>{submissions.push(value);return success;}});
    function find(node) {
      if (typeof node !== 'object' || node===null) return null;
      if (Array.isArray(node)) return node.map(find).find(Boolean)||null;
      return typeof node.props?.onSubmit === 'function' ? node : find(node.children);
    }
    const form=find(tree);assert(form);
    return () => form.props.onSubmit({preventDefault(){}});
  }
  await mount(draftKey)();
  const first = submissions[0].submissionId;assert(first);assert(drafts.has(draftKey));
  await mount(draftKey)();
  assert.equal(submissions[1].submissionId, first);
  success=true;
  await mount(editKey,{id:'existing',title:'Original',description:'Old',category,condition,imageUrls:[PNG]})();
  assert.equal(submissions[2].submissionId, undefined);
  assert.equal(getDraftSubmissionId(draftKey,storage),first);
  await mount(draftKey)();
  assert.equal(submissions[3].submissionId, first);
  assert(!drafts.has(draftKey));
  assert.notEqual(getDraftSubmissionId(draftKey,storage), first);
});
