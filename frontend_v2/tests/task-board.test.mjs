import test from "node:test";
import assert from "node:assert/strict";
import {taskMetadata,taskDeadline,taskDate,previewMove,rollbackMove,taskViewKey,preferredView,taskGroups,taskTree,visibleTasks,isOverdue,progressText} from "../features/target/data/types/task.ts";

test("Board preserves server order within status, shares List sorting and hides children",()=>{
  const rows=[7,3,8,1].map(id=>({id,parent_id:id===8?3:null,title:String(id),status:id===1?"completed":"todo"}));
  const tree=taskTree(rows);
  const groups=sort=>taskGroups(visibleTasks(tree,{search:"",sort}).roots).map(group=>group.tasks.map(t=>t.id));
  assert.deepEqual(groups(""),[[7,3],[],[1]]);
  assert.deepEqual(groups("title"),[[3,7],[],[1]]);
  assert.deepEqual(groups(""),[[7,3],[],[1]]);
});

test("List preference is scoped to account and Target with safe Board fallback",t=>{
  const key=taskViewKey(12,3);
  const original=Object.getOwnPropertyDescriptor(globalThis,"localStorage");
  t.after(()=>{
    if(original) Object.defineProperty(globalThis,"localStorage",original);
    else delete globalThis.localStorage;
  });
  Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{getItem:k=>k===key?"List":"unknown"}});
  assert.equal(preferredView(key),"List");
  assert.equal(preferredView(taskViewKey(1,23)),"Board");
  assert.equal(preferredView(taskViewKey(12,4)),"Board");
  assert.equal(preferredView(taskViewKey(14,3)),"Board");
  Object.defineProperty(globalThis,"localStorage",{configurable:true,get(){throw Error("denied");}});
  assert.equal(preferredView(key),"Board");
});

test("No invented metadata and overdue starts at midnight WIB only for unfinished tasks",()=>{
  assert.equal(progressText({}),"");
  assert.equal(isOverdue({}),false);
  const task={due_date:"2026-12-31",status:"in_progress"};
  const midnight=new Date("2026-12-31T17:00:00Z");
  assert.equal(isOverdue(task,new Date(midnight.getTime()-1)),false);
  assert.equal(isOverdue(task,midnight),true);
  assert.equal(isOverdue({...task,status:"completed"},midnight),false);
});

test("List and Board keep scoped metadata on movement and rollback without inventing counts",()=>{
  assert.deepEqual(taskMetadata({}),[]);
  assert.deepEqual(taskMetadata({activities_count:0,attachments_count:0,children_total:0}),[]);
  const task={id:8,parent_id:null,status:"todo",activities_count:3,attachments_count:2,children_total:5,children_completed:2};
  const original=[task];
  const optimistic=previewMove(original,8,{status:"in_progress"});
  const list=visibleTasks(taskTree(optimistic),{search:""}).roots;
  const card=taskGroups(list)[1].tasks[0];
  const expected=["3 aktivitas","2 lampiran","2 dari 5 subtugas selesai"];
  for(const row of [card,list[0],rollbackMove(optimistic,{original,optimistic})[0]]){
    assert.deepEqual(taskMetadata(row).map(item=>item.label),expected);
  }
  assert.equal(taskMetadata({children_total:2,children_completed:0})[0].value,"0/2");
  assert.deepEqual(taskMetadata({children_total:2}),[]);
});

test("WIB date formatting and deadline tones distinguish completion from lateness",()=>{
  const date="2027-01-01";
  const task={status:"todo",due_date:date};
  assert.match(taskDate(date),/^1 Jan 2027$/);
  assert.equal(taskDeadline({},date).tone,"text-muted");
  assert.equal(taskDeadline(task,"2026-12-31").label,"Mendatang");
  assert.equal(taskDeadline(task,date).label,"Hari ini");
  assert.equal(taskDeadline(task,"2027-01-02").label,"Terlambat");
  assert.equal(taskDeadline({...task,status:"completed"},"2027-01-02").tone,"text-emerald-700");
});
