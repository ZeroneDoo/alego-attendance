import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {canCreateTask, visibleTasks, taskAccess, taskTree, taskRequest, targetScope, progressText, taskStatuses} from "../features/target/data/types/task.ts";

const target={created_by:11,members:[{id:2},{id:3}]};
const employee={id:12,role:"employee",employee:{id:2}};
const row={id:8,parent_id:null,created_by:13,assignees:[{id:2}]};

test("employees use Employee IDs for assignments and User IDs for ownership",()=>{
  assert.deepEqual(taskAccess(target,row,employee),{write:true,edit:true,remove:false,move:true});
  assert.equal(taskAccess(target,row,{...employee,id:11}).edit,true);
  assert.equal(taskAccess(target,row,{...employee,id:11}).remove,false);
  assert.equal(taskAccess(target,row,{...employee,id:13}).remove,true);
  assert.equal(taskAccess(target,row,{...employee,id:13,employee:{id:4}}).write,false);
  for(const role of ["admin","super_admin"]) {
    assert.equal(taskAccess(target,row,{id:10,role}).remove,role==="admin");
    assert.equal(taskAccess({...target,archived_at:"2026-12-01"},row,{id:10,role}).write,false);
  }
  assert.equal(taskAccess(target,row,{...employee,role:"operator"}).move,false);
});

test("hierarchy preserves sibling order regardless of page boundaries",()=>{
  const tree=taskTree([{id:10,parent_id:8},row,{id:9,parent_id:8}]);
  assert.deepEqual(tree.get(0),[row]);
  assert.deepEqual(tree.get(8).map(t=>t.id),[10,9]);
});

test("100% without Activity keeps the server status",()=>{
  const t={status:"in_progress",children_total:3,children_completed:3,progress_percent:100,missing_activity:true};
  assert.equal(progressText(t),"3/3 · 100%");
  assert.equal(taskStatuses[t.status],"Berjalan");
  assert.equal(progressText(row),"");
});

test("revision survives DELETE, conversion, relationship removal and restore",()=>{
  assert.deepEqual(taskRequest(4,{action:"delete",id:8}),{method:"DELETE",path:"tasks/8",body:'{"revision":4}'});
  for(const [action,fields] of [["hierarchy",{parent_id:null}],["assign",{assignee_ids:[]}],["edit",{label_ids:[]}],["restore",{}]]){
    const request=taskRequest(9,{action,id:8,fields});
    assert.deepEqual(JSON.parse(request.body),{...fields,revision:9});
    assert.equal(request.path,action==="edit"?"tasks/8":"tasks/8/"+action);
  }
});

test("settled mutations invalidate the shared Target prefix per account and role",()=>{
  assert.deepEqual(targetScope(employee),["targets",12,"employee"]);
  assert.notDeepEqual(targetScope(employee),targetScope({...employee,id:11}));
  assert.notDeepEqual(targetScope(employee),targetScope({...employee,role:"admin"}));
  const hook=readFileSync(new URL("../features/target/presentation/hooks/useTasks.ts",import.meta.url),"utf8");
  assert.match(hook,/onSettled:\s*\(\)\s*=>\s*client\.invalidateQueries\(\{\s*queryKey:\s*scope/);
  assert.match(hook,/retry:\s*false/);
});

test("label definition rights and revision-bound requests",async()=>{
  const {canManageLabel}=await import("../features/target/data/types/task.ts");
  const label={id:7,created_by:12};
  assert.equal(canManageLabel(target,label,employee),true);
  assert.equal(canManageLabel(target,label,{...employee,id:11}),true);
  assert.equal(canManageLabel(target,label,{...employee,id:14}),false);
  assert.equal(canManageLabel(target,label,{...employee,role:"operator"}),false);
  assert.equal(canManageLabel(target,label,{...employee,employee:{id:99}}),false);
  assert.equal(canManageLabel({...target,archived_at:"2026-12-21"},label,{role:"admin"}),false);
  assert.deepEqual(taskRequest(3,{action:"deleteLabel",id:7}),{method:"DELETE",path:"labels/7",body:'{"revision":3}'});
  const fields={name:"Tim",color:"#334455"};
  assert.deepEqual(taskRequest(4,{action:"editLabel",id:7,fields}),{method:"PATCH",path:"labels/7",body:JSON.stringify({...fields,revision:4})});
});

test("missing identities, archived targets and nonmembers cannot write",()=>{
  for(const actor of [null,undefined,{}, {role:"admin"}, {...employee,employee:null}, {...employee,role:"operator"}]){
    assert.equal(canCreateTask(target,actor),false);
    assert.equal(taskAccess(target,row,actor).move,false);
  }
  assert.equal(canCreateTask({...target,members:[]},employee),false);
  assert.equal(canCreateTask({...target,members:[]},{id:5,role:"admin"}),true);
  assert.equal(canCreateTask({...target,archived_at:"2026-12-22"},employee),false);
  assert.equal(taskAccess(target,{...row,assignees:[]},employee).move,false);
});

test("workspace search keeps the parent and isolates matching subtasks without changing the source",()=>{
  const root={...row,code:"T1",title:"Presentasi",priority:"normal",labels:[],assignees:[],due_date:null};
  const other={...root,id:10,title:"Agenda",due_date:"2026-12-30"};
  const child={...root,id:11,parent_id:8,title:"Bahan",priority:"urgent",assignees:[{id:2,name:"Dewi"}]};
  const tree=taskTree([root,other,child,{...child,id:12,title:"Foto"}]);
  const base={search:"",priority:"",assignee:"",sort:""};
  const result=visibleTasks(tree,{...base,search:" BAHAN ",priority:"urgent",assignee:"2"});
  assert.deepEqual(result.roots,[root]);
  assert.deepEqual(result.children.get(8),[child]);
  assert.equal(tree.get(8).length,2);
  assert.equal(visibleTasks(tree,{...base,assignee:"none"}).children.size,0);
  for(const sort of ["deadline","title"]) assert.deepEqual(visibleTasks(tree,{...base,sort}).roots,[other,root]);
  assert.deepEqual(tree.get(0),[root,other]);
  assert.deepEqual(visibleTasks(taskTree([]),base).roots,[]);
});

test("one task timeline in the drawer and separate global history entry",()=>{
  const source=file=>readFileSync(new URL("../"+file,import.meta.url),"utf8");
  const drawer=source("features/target/presentation/TaskDialogs.tsx");
  assert.equal(drawer.match(/<ActivityTimeline\b/g)?.length,1);
  assert.match(drawer,/task:t,trash:w.trash/);
  assert.match(source("features/target/presentation/TargetPage.tsx"),/href="\/activities"/);
  assert.doesNotMatch(source("components/layout/sidebar.tsx"),/href: *"\/activities"/);
});
