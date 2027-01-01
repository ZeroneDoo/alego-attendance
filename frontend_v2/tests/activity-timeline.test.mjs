import test from "node:test";
import assert from "node:assert/strict";
import {pageAccess} from "../lib/navigation.ts";
import {
  activityBody,activityKeys,canReadActivities,followUps,grouped,mayEdit,timelinePath,uploadError,wibParts,writable,
} from "../features/activity/data/types/activity.ts";
import {taskAccess} from "../features/target/data/types/task.ts";

const actor={id:12,role:"employee",employee:{id:7}};
const target={id:8,members:[{id:7}]};
const task={id:9,assignees:[{id:7}]};
const context={kind:"target",target,task};

test("unresolved accounts cannot start a timeline or produce private keys",()=>{
  for(const user of [null,undefined,{}, {...actor,id:null}, {...actor,role:"operator"},
    {...actor,employee:null}, {...actor,employee:{}}]){
    assert.equal(canReadActivities(user),false);
    assert.deepEqual(activityKeys(user,8),[]);
  }
  assert.equal(canReadActivities(actor),true);
  assert.deepEqual(activityKeys({id:12,role:"admin",employee:null}),[["activities",12,"admin"]]);
});

test("empty timelines and tasks without members or assignees",()=>{
  assert.deepEqual(grouped([]),[]);
  const access=taskAccess({...target,members:[]},{...task,assignees:[]},actor);
  assert.equal(access.write,false);
  assert.equal(access.move,false);
});

test("WIB date boundary and grouped historical entries keep server ordering",()=>{
  assert.deepEqual(wibParts(new Date("2026-12-31T17:00:00Z")),{date:"2027-01-01",time:"00:00"});
  assert.deepEqual(wibParts(new Date("2026-12-31T16:59:59Z")),{date:"2026-12-31",time:"23:59"});
  const a={activity_date:"2025-01-01",created_at:"2026-12-31T17:00:00Z"};
  const b={activity_date:"2024-12-31"};
  assert.deepEqual(grouped([a,a,b]),[[a.activity_date,[a,a]],[b.activity_date,[b]]]);
  assert.deepEqual(Object.values(followUps).map(v=>v[0]),["Mendatang","Hari ini","Terlewat"]);
});

test("each timeline selects one authorized collection",()=>{
  assert.equal(timelinePath(context),"targets/8/tasks/9/activities");
  assert.equal(timelinePath({...context,task:undefined}),"targets/8/activities");
  assert.equal(timelinePath({kind:"customer",id:4}),"customers/4/activities");
  assert.equal(timelinePath({kind:"global"}),"activities");
  assert.equal(writable({...context,trash:true}),false);
  assert.equal(writable({...context,target:{...target,archived_at:"2026-12-21"}}),false);
});

test("operator denied, employee ownership, read-only and completion permissions",()=>{
  const row={created_by:12};
  assert.equal(pageAccess("/activities","operator"),"denied");
  assert.equal(mayEdit({...actor,role:"operator"},row),false);
  for(const role of ["employee","admin","super_admin"]){
    assert.equal(pageAccess("/activities",role),"available");
    assert.equal(mayEdit({...actor,role},row),role!=="super_admin");
    assert.equal(mayEdit({...actor,role},{created_by:22}),false);
    assert.equal(mayEdit({...actor,role},{...row,read_only:true}),false);
  }
  assert.equal(taskAccess(target,task,actor).move,true);
  assert.equal(taskAccess(target,{...task,assignees:[]},actor).move,false);
});

test("existing files count toward the limit and replacement frees a slot",()=>{
  const file={size:5*1024*1024,type:"image/webp"};
  assert.ok(uploadError(5,[file]));
  for(const type of ["image/webp","image/jpeg","image/png","application/pdf"]){
    assert.equal(uploadError(4,[{...file,type}]),undefined);
  }
  assert.ok(uploadError(0,[{...file,size:file.size+1}]));
  assert.ok(uploadError(0,[{...file,type:"image/svg+xml"}]));
  assert.ok(uploadError(0,[{...file,size:0}]));
});

test("atomic completion and multipart replacement are distinct writes",()=>{
  const create=activityBody(new FormData(),[],[],4,true);
  assert.equal(create.get("complete_task"),"1");
  assert.equal(create.get("revision"),"4");
  const file=new File(["data"],"note.pdf",{type:"application/pdf"});
  const edit=activityBody(new FormData(),[file],[2,3],5);
  assert.equal(edit.has("complete_task"),false);
  assert.deepEqual(edit.getAll("remove_attachment_ids[]"),["2","3"]);
  assert.equal(edit.get("attachments[]").name,"note.pdf");
  assert.equal(activityBody(new FormData(),[],[]).has("revision"),false);
});

test("activity invalidation includes target list, detail and drawer only in the active account",()=>{
  assert.deepEqual(activityKeys(actor,8),[["activities",12,"employee"],["targets",12,"employee","detail",8],
    ["targets",12,"employee","tasks",8],["targets",12,"employee","list"]]);
  assert.deepEqual(activityKeys(actor),[["activities",12,"employee"]]);
  assert.notDeepEqual(activityKeys(actor),activityKeys({...actor,id:3}));
  assert.notDeepEqual(activityKeys(actor),activityKeys({...actor,role:"admin"}));
});
