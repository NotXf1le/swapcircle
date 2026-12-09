import { applySwipeHistory, clearSwipeWishOwnership } from './swipe-history.js';

// Retained and verified SwapCircle exchange engine.
const sc8=(()=>{
 const H=3600000, DAY=24*H, MEETING_PLACE='UDG', ACTIVE=new Set(['waiting','meeting','ready','review']);
 const people=c=>[...new Set(c.steps.map(s=>s.fromParticipantId))];
 const key=steps=>JSON.stringify(steps.map(s=>[s.itemGivenId,s.toParticipantId]).sort((a,b)=>a[0].localeCompare(b[0])));
 const stepKey=(s,id)=>JSON.stringify([s.itemGivenId,s.toParticipantId,id]);
 const confirmations=c=>c.steps.flatMap(s=>[stepKey(s,s.fromParticipantId),stepKey(s,s.toParticipantId)]);
 const lock=room=>new Set((room.swapRecords||[]).filter(c=>ACTIVE.has(c.status)).flatMap(c=>c.steps.map(s=>s.itemGivenId)));
 const available=room=>{const locked=lock(room);return room.items.filter(i=>!i.deletedAt&&!i.swappedAt&&!locked.has(i.id))};
 const all=(ids,yes)=>{const set=new Set(yes);return ids.every(id=>set.has(id))};
 const err=(code)=>{throw Object.assign(new Error(code),{code})};
 function migrate(room,now=Date.now()){
  const wishes=Object.create(null);for(const p of room.participants){const a=room.wishesByOwner?.[p.id];wishes[p.id]=[...new Set(Array.isArray(a)?a:room.items.filter(i=>i.ownerId===p.id).flatMap(i=>i.wantedItemIds||[]))];}
  return {...room,wishesByOwner:wishes,items:room.items.map(i=>i.wantedItemIds?.length?{...i,wantedItemIds:[]}:i),swapRecords:(room.swapRecords||[]).map(c=>{if(c.protocol===1){
   if(!c.meeting||c.meeting.place===MEETING_PLACE||!ACTIVE.has(c.status)||c.status==='review')return c;
   // Keep a recorded handover intact; an old unperformed meeting must be agreed again.
   if(c.confirmed?.length)return {...c,status:'review',deadline:null};
   const windowUntil=now+2*DAY;return {...c,status:'meeting',meeting:null,meetingAccepted:[],meetingWindowUntil:windowUntil,deadline:windowUntil};
  }let status=c.status==='ready'?(c.confirmed?.length?'review':'meeting'):c.status;return {...c,protocol:1,cycleKey:key(c.steps),status,accepted:c.accepted||[],confirmed:c.confirmed||[],meeting:null,meetingAccepted:[],deadline:ACTIVE.has(status)?now+DAY:null,retryAt:status==='declined'?now+H:0};})};
 }
 function expire(room,now=Date.now()){
  let changed=false;const records=(room.swapRecords||[]).map(c=>{if(!ACTIVE.has(c.status)||c.status==='review'||!c.deadline||c.deadline>now)return c;changed=true;return {...c,status:c.confirmed?.length?'review':'expired',finishedAt:now,retryAt:now+H,deadline:null};});return changed?{...room,swapRecords:records}:room;
 }
 function candidates(room,now=Date.now(),limit=400000){
  // Owner graph: u -> v is labelled by every available item of v wanted by u.
  // An owner-simple cycle is exactly a feasible exchange of one item/person.
  const items=available(room).sort((a,b)=>(a.createdAt||0)-(b.createdAt||0)||a.id.localeCompare(b.id));
  const usedOwners=new Set(),result=[],byId=new Map(),adj=new Map();
  for(const c of room.swapRecords||[])if(ACTIVE.has(c.status))for(const p of people(c))usedOwners.add(p);
  const blocked=new Set((room.swapRecords||[]).filter(c=>['declined','expired','cancelled'].includes(c.status)&&c.retryAt>now).map(c=>c.cycleKey||key(c.steps)));
  for(const i of items)if(!usedOwners.has(i.ownerId)){byId.set(i.id,i);if(!adj.has(i.ownerId))adj.set(i.ownerId,new Map());}
  let edgeId=0;
  for(const [owner,edges] of adj){
   for(const id of [...new Set(room.wishesByOwner?.[owner]||[])].sort()){
    const item=byId.get(id);if(!item||item.ownerId===owner)continue;
    let edge=edges.get(item.ownerId);if(!edge){edge={id:edgeId++,to:item.ownerId,items:[]};edges.set(item.ownerId,edge)}edge.items.push(item);
   }
  }
  const owners=[...adj.keys()],out=new Map([...adj].map(([u,edges])=>[u,[...edges.values()]]));
  let checks=0,truncated=false;
  const spend=(n=1)=>{if(checks+n>limit){truncated=true;return false}checks+=n;return true};
  // Enumerate item labels only if a specific previously rejected assignment
  // is still on cooldown. Do not enumerate the Cartesian product by default.
  function tryCycle(path){
   const n=path.length,edges=path.map((u,j)=>adj.get(u).get(path[(j+1)%n])),positions=new Array(n).fill(0);
   while(!truncated){
    if(!spend(n))return false;
    const receiveOrder=edges.map((_,j)=>{const k=(j+n-1)%n;return edges[k].items[positions[k]]});
    const ids=[receiveOrder[0],...receiveOrder.slice(1).reverse()];
    const steps=ids.map((i,j)=>{const next=ids[(j+1)%n],prev=ids[(j+n-1)%n];return {fromParticipantId:i.ownerId,toParticipantId:next.ownerId,itemGivenId:i.id,itemGivenTitle:i.title,itemGivenCode:i.code,itemReceivedId:prev.id,itemReceivedTitle:prev.title}});
    const k=key(steps);
    if(!blocked.has(k)){result.push({id:k,cycleKey:k,protocol:1,status:'proposed',steps,length:n,accepted:[],confirmed:[],meeting:null,meetingAccepted:[]});for(const u of path)usedOwners.add(u);return true;}
    let j=n-1;while(j>=0){positions[j]++;if(positions[j]<edges[j].items.length)break;positions[j]=0;j--}if(j<0)return false;
   }return false;
  }
  // Preserve preference for direct swaps; all other lengths are allowed.
  direct:for(const u of owners){if(usedOwners.has(u))continue;for(const e of out.get(u)){if(!spend())break direct;if(usedOwners.has(e.to)||!adj.get(e.to).has(u))continue;if(tryCycle([u,e.to]))break;if(truncated)break direct;}}
  // Iterative DFS: no JS recursion limit, no hard bound on cycle length.
  // Greedily remove matched owners and continue the same traversal.
  function scan(excluded){
   const done=new Set(),onPath=new Map(),stack=[];let blockedPath=null;
   const push=u=>{onPath.set(u,stack.length);stack.push({u,next:0})};
   const pop=()=>{const f=stack.pop();onPath.delete(f.u);done.add(f.u)};
   for(const root of owners){
    if(truncated)break;if(usedOwners.has(root)||done.has(root))continue;push(root);
    while(stack.length&&!truncated){
     const f=stack[stack.length-1],edges=out.get(f.u);
     if(f.next>=edges.length){pop();continue}
     if(!spend())break;const e=edges[f.next++];if(excluded.has(e.id)||usedOwners.has(e.to))continue;
     const idx=onPath.get(e.to);
     if(idx!==undefined){const path=stack.slice(idx).map(x=>x.u);if(tryCycle(path)){while(stack.length>idx)pop()}else if(!truncated&&!blockedPath)blockedPath=path;}
     else if(!done.has(e.to))push(e.to);
    }
   }
   return blockedPath;
  }
  if(!truncated){
   // An all-blocked owner cycle may obscure other cycles in DFS. Search
   // alternative graphs lazily, omitting one edge of that cycle per branch.
   // Every distinct owner cycle omits at least one of those edges.
   // This fallback is bounded by the same work budget and is only used
   // while exact combinations are on cooldown.
   let pending=[],excluded=new Set();
   while(!truncated){
    const before=result.length,path=scan(excluded);
    if(truncated)break;
    if(excluded.size&&result.length>before){pending=[];excluded=new Set();continue}
    if(path){
     if(path.some(u=>usedOwners.has(u))){pending=[];excluded=new Set();continue}
     pending.push({base:excluded,edges:path.map((u,j)=>adj.get(u).get(path[(j+1)%path.length]).id),next:0});
    }
    while(pending.length&&pending[pending.length-1].next===pending[pending.length-1].edges.length)pending.pop();
    if(!pending.length)break;
    if(!spend())break;const job=pending[pending.length-1];excluded=new Set(job.base);excluded.add(job.edges[job.next++]);
   }
  }
  return {cycles:result,checks,truncated};
 }
 function proposals(room,now=Date.now()){return [...(room.swapRecords||[]).filter(c=>ACTIVE.has(c.status)),...candidates(room,now).cycles];}
 function act(input,uid,cmd,now=Date.now()){
  let room=expire(input,now);if(!room.participants.some(p=>p.id===uid))err('identity');if(!cmd||typeof cmd.type!=='string')err('invalid');
  const items=room.items,locked=lock(room),item=items.find(i=>i.id===cmd.itemId),own=item?.ownerId===uid;
  const canReview=candidate=>!!candidate&&candidate.ownerId!==uid&&!candidate.deletedAt&&!candidate.swappedAt&&!locked.has(candidate.id);
  const setWish=(input,id,value)=>{const old=input.wishesByOwner[uid]||[];return {...input,wishesByOwner:{...input.wishesByOwner,[uid]:value?[...new Set([...old,id])]:old.filter(i=>i!==id)}};};
  if(['swipe','swipeUndo','swipeReset','swipeImport'].includes(cmd.type)){
   const byId=new Map(items.map(candidate=>[candidate.id,candidate]));
   return applySwipeHistory(room,uid,cmd,{available:id=>canReview(byId.get(id)),known:id=>byId.has(id)&&byId.get(id).ownerId!==uid,setWish,fail:err});
  }
  if(cmd.type==='wish'){if(typeof cmd.value!=='boolean')err('invalid');if(cmd.value&&!canReview(item))err('unavailable');return clearSwipeWishOwnership(setWish(room,cmd.itemId,cmd.value),uid,cmd.itemId);}
  if(['create','edit','delete','restore'].includes(cmd.type)){
   if(cmd.type!=='create'&&(!own||locked.has(item.id)||item.swappedAt))err('unavailable');
   if(cmd.type==='delete'||cmd.type==='restore')return {...room,items:items.map(i=>i.id===item.id?{...i,deletedAt:cmd.type==='delete'?now:null}:i)};
   const p=cmd.item||{},title=String(p.title||'').trim(),description=String(p.description||'').trim(),category=String(p.category||''),condition=String(p.condition||''),photos=p.imageUrls;
   if(!title||title.length>200||description.length>4000||!category||!condition||category.length>100||condition.length>100||!Array.isArray(photos)||photos.length<1||photos.length>6||photos.some(x=>typeof x!=='string'||x.length>2500000))err('invalid');
   if(cmd.type==='edit'&&item.deletedAt)err('unavailable');
   const data={title,description,category,condition,imageUrl:photos[0],imageUrls:photos,wantedItemIds:[]};
   if(cmd.type==='edit')return {...room,items:items.map(i=>i.id===item.id?{...i,...data}:i)};
   if(typeof p.id!=='string'||items.some(i=>i.id===p.id))err('invalid');return {...room,items:[{...data,id:p.id,ownerId:uid,code:p.code||p.id,fallbackIcon:'sparkles',createdAt:now},...items]};
  }
  let record=room.swapRecords.find(c=>(c.id===cmd.id||(c.cycleKey===cmd.id&&c.status==='waiting'&&['accept','decline'].includes(cmd.type)))&&ACTIVE.has(c.status));
  if(!record){if(!['accept','decline'].includes(cmd.type))err('stale');const candidate=candidates(room,now).cycles.find(c=>c.id===cmd.id);if(!candidate)err('stale');record={...candidate,id:candidate.cycleKey+'@'+now,createdAt:now,status:'waiting',deadline:now+DAY};}
  const ps=people(record);if(!ps.includes(uid))err('identity');const c={...record,accepted:[...(record.accepted||[])],confirmed:[...(record.confirmed||[])],meetingAccepted:[...(record.meetingAccepted||[])]};
  const close=status=>{c.status=status;c.finishedAt=now;c.deadline=null;c.retryAt=now+H;};
  switch(cmd.type){
   case 'accept': if(c.status!=='waiting')err('stage');c.accepted=[...new Set([...c.accepted,uid])];if(all(ps,c.accepted)){c.status='meeting';c.meetingWindowUntil=now+2*DAY;c.deadline=c.meetingWindowUntil;}break;
   case 'decline': if(!['waiting','meeting','ready'].includes(c.status)||c.confirmed.length)err('stage');close(c.accepted.includes(uid)?'cancelled':'declined');break;
   case 'meeting': {if(c.status!=='meeting')err('stage');const time=Number(cmd.time);if((cmd.place!==undefined&&cmd.place!==MEETING_PLACE)||!Number.isFinite(time)||time<now+60000||time>now+14*DAY)err('meeting');c.meeting={place:MEETING_PLACE,time,proposedBy:uid};c.meetingAccepted=[uid];c.meetingWindowUntil=c.meetingWindowUntil||c.deadline||now+2*DAY;c.deadline=Math.min(c.meetingWindowUntil,time);break;}
   case 'meetingAccept': if(c.status!=='meeting'||!c.meeting||cmd.meetingTime!==c.meeting.time||c.meeting.place!==MEETING_PLACE||(cmd.meetingPlace!==undefined&&cmd.meetingPlace!==MEETING_PLACE)||c.meeting.time<=now)err('stale');c.meetingAccepted=[...new Set([...c.meetingAccepted,uid])];if(all(ps,c.meetingAccepted)){c.status='ready';c.deadline=c.meeting.time+DAY;}break;
   case 'meetingChange': if(c.status!=='meeting'||!c.meeting)err('stage');c.meeting=null;c.meetingAccepted=[];c.deadline=c.meetingWindowUntil||c.deadline;break;
   case 'confirm': {if(!['ready','review'].includes(c.status))err('stage');const s=c.steps.find(s=>s.itemGivenId===cmd.itemId&&(s.fromParticipantId===uid||s.toParticipantId===uid));if(!s)err('identity');const k=stepKey(s,uid);c.confirmed=[...new Set([...c.confirmed,k])];if(all(confirmations(c),c.confirmed))close('complete');break;}
   case 'issue': if(c.status!=='ready'&&c.status!=='review')err('stage');c.status='review';c.deadline=null;c.issueBy=uid;break;
   default:err('invalid');
  }
  const ids=new Set(c.steps.map(s=>s.itemGivenId));return {...room,swapRecords:[...room.swapRecords.filter(r=>r.id!==c.id),c],items:c.status==='complete'?items.map(i=>ids.has(i.id)?{...i,swappedAt:now}:i):items};
 }
 return {MEETING_PLACE,ACTIVE,people,key,stepKey,confirmations,lock,available,migrate,expire,candidates,proposals,act};
})();
export const exchangeEngine = sc8;
