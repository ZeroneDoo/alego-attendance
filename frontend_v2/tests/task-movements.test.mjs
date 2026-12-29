import test from "node:test";
import assert from "node:assert/strict";
import {createMovements} from "../features/target/data/movement.ts";
import {projectMove,previewMove,taskGroups,taskTree,visibleTasks} from "../features/target/data/types/task.ts";

const move=(id,status,fields={})=>({action:"move",id,fields:{status,...fields}});
function setup(){
  let cache={revision:1,rows:[1,2,3].map(id=>({id,parent_id:null,status:"todo",title:String(id)}))};
  let server=cache;
  const requests=[],messages=[];
  let reads=0;
  const queue=createMovements({
    read:()=>cache,
    persist(input,revision){
      const deferred=Promise.withResolvers();
      requests.push({...deferred,input,revision});
      return deferred.promise;
    },
    refresh:async()=>{reads++;return server;},
    settle:data=>{cache=data;},
    notify:text=>messages.push(text),cancelReads:()=>{},
  },projectMove);
  const view=()=>queue.snapshot()??cache;
  const ids=rows=>taskGroups(visibleTasks(taskTree(rows),{search:""}).roots).map(g=>g.tasks.map(t=>t.id));
  function commit(index){
    const {input,revision}=requests[index];
    assert.equal(revision,server.revision);
    server={revision:revision+1,rows:previewMove(server.rows,input.id,input.fields)};
  }
  return {queue,requests,messages,commit,view,reads:()=>reads,visible:()=>ids(view().rows),persisted:()=>ids(server.rows),
    send:input=>queue.enqueue(input,view().revision),
    poll:data=>{cache=data;},
    external:data=>{server=data;},
    async accept(index){commit(index);requests[index].resolve({revision:server.revision});await requests[index].promise;},
    async fail(index,status){requests[index].reject({status});await requests[index].promise.catch(()=>{});}
  };
}

test("Board and List expose successive drops immediately, serialize only writes and skip no-ops",async()=>{
  const a=setup();
  a.send(move(1,"in_progress"));
  a.send(move(1,"todo",{after_id:3}));
  a.send(move(2,"in_progress"));
  a.send(move(2,"in_progress"));
  assert.deepEqual(a.visible(),[[3,1],[2],[]]);
  assert.equal(a.requests.length,1);
  const guard=a.queue.guard(1);
  await a.accept(0);
  assert.equal(a.queue.guard(a.view().revision),guard);
  assert.deepEqual(a.visible(),[[3,1],[2],[]]);
  assert.equal(a.requests[1].input.fields.after_id,3);
  await a.accept(1);
  await a.accept(2);
  assert.deepEqual(a.requests.map(r=>r.revision),[1,2,3]);
  assert.equal(a.reads(),0);
  assert.deepEqual(a.visible(),a.persisted());
  assert.equal(a.queue.snapshot(),undefined);
});

test("422 removes only the failed intent, rebasing a newer drop of the same task",async()=>{
  const a=setup();
  a.send(move(1,"in_progress"));
  a.send(move(1,"todo",{after_id:3}));
  await a.fail(0,422);
  assert.deepEqual(a.visible(),[[2,3,1],[],[]]);
  assert.equal(a.requests[1].revision,1);
  await a.accept(1);
  assert.equal(a.reads(),0);
  assert.deepEqual(a.visible(),a.persisted());
});

test("409 reads current revision once and preserves another member's order",async()=>{
  const a=setup();
  const [x,y,z]=a.view().rows;
  a.send(move(1,"in_progress"));
  a.send(move(2,"in_progress"));
  a.external({rows:[z,y,x],revision:8});
  await a.fail(0,409);
  assert.equal(a.reads(),1);
  assert.equal(a.requests[1].revision,8);
  await a.accept(1);
  assert.deepEqual(a.persisted(),[[3,1],[2],[]]);
  assert.deepEqual(a.visible(),a.persisted());
});

test("lost response reconciles committed move without replay",async()=>{
  const a=setup();
  a.send(move(1,"in_progress"));
  a.commit(0);
  await a.fail(0,undefined);
  assert.equal(a.requests.length,1);
  assert.equal(a.reads(),1);
  assert.deepEqual(a.visible(),a.persisted());
});

test("poll cannot replace optimistic rows and older acknowledgment cannot overwrite a newer revision",async()=>{
  const a=setup();
  const [x,y,z]=a.view().rows;
  a.send(move(1,"in_progress"));
  a.poll({revision:5,rows:[z,x,y]});
  assert.deepEqual(a.visible(),[[2,3],[1],[]]);
  await a.accept(0);
  assert.equal(a.view().revision,5);
  assert.deepEqual(a.visible(),[[3,1,2],[],[]]);
});

test("independent targets and account switch isolate pending writes",async()=>{
  const a=setup(),b=setup();
  a.send(move(1,"in_progress"));
  a.send(move(2,"in_progress"));
  b.send(move(3,"in_progress"));
  a.queue.stop();
  await b.accept(0);
  await a.accept(0);
  assert.equal(a.requests.length,1);
  assert.equal(a.view().revision,1);
  assert.deepEqual(b.visible(),[[1,2],[3],[]]);
});

test("cancelling evidence form leaves preceding valid move pending without a completed write",async()=>{
  const a=setup();
  a.view().rows[0].missing_activity=true;
  a.send(move(1,"in_progress"));
  assert.equal(a.send(move(1,"completed")),false);
  await a.accept(0);
  assert.equal(a.requests.length,1);
  assert.deepEqual(a.visible(),[[2,3],[1],[]]);
});
