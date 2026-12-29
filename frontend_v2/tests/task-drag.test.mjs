import test from "node:test";
import assert from "node:assert/strict";
import {currentDrag,placement,previewMove,rollbackMove,transitionIssue,needsActivity,taskAccess,taskRequest,taskTree,taskGroups,visibleTasks} from "../features/target/data/types/task.ts";

const rows=[1,2,3,4,5].map(id=>({id,parent_id:id===5?1:null,status:id===4?"in_progress":"todo",title:String(id),assignees:[]}));
const [first,second,third,running,child]=rows;
function order(task,status,index){
  const fields=placement(rows,task,status,index,true);
  const list=visibleTasks(taskTree(previewMove(rows,task.id,fields)),{search:""}).roots;
  return taskGroups(list).map(g=>g.tasks.map(t=>t.id));
}
test("relative first, last, middle, empty and unchanged Board placements share List order",()=>{
  assert.deepEqual(order(third,"todo",0),[[3,1,2],[4],[]]);
  assert.deepEqual(order(first,"todo",2),[[2,3,1],[4],[]]);
  assert.deepEqual(order(running,"todo",1),[[1,4,2,3],[],[]]);
  assert.deepEqual(order(first,"completed",0),[[2,3],[4],[1]]);
  assert.equal(placement(rows,second,"todo",1,true),null);
  const fields=placement(rows,running,"todo",1,true);
  assert.deepEqual(JSON.parse(taskRequest(9,{action:"move",id:4,fields}).body),
    {revision:9,status:"todo",after_id:1,before_id:2});
});
test("filtered move sends status only and suppresses reorder",()=>{
  assert.equal(placement(rows,second,"todo",0,false),null);
  assert.deepEqual(placement(rows,first,"in_progress",0,false),{status:"in_progress"});
});
test("cancel preserves source and rollback cannot replace concurrent changes",()=>{
  const optimistic=previewMove(rows,1,{status:"in_progress"});
  assert.equal(rows[0].status,"todo");
  const snapshot={original:rows,optimistic};
  assert.equal(rollbackMove(optimistic,snapshot),rows);
  assert.equal(rollbackMove([...optimistic],snapshot),undefined);
  assert.equal(rollbackMove(undefined,snapshot),undefined);
});
test("incomplete children take precedence over evidence and completed parents stay derived",()=>{
  const task={...first,missing_activity:true,children_total:1,children_completed:0};
  assert.match(transitionIssue(task,"completed",[child]),/subtugas/);
  assert.equal(transitionIssue({...task,children_completed:1},"completed",[{...child,status:"completed"}]),"");
  assert.equal(needsActivity(task,"completed"),true);
  assert.equal(needsActivity(task,"in_progress"),false);
  assert.match(transitionIssue({...task,status:"completed"},"in_progress",[child]),/subtugas/);
});
test("operators, archived targets and unassigned non-creators cannot move",()=>{
  const target={members:[{id:7}]};
  const user={id:6,employee:{id:7},role:"employee"};
  assert.equal(taskAccess(target,first,user).move,false);
  assert.equal(taskAccess(target,first,{...user,role:"operator"}).move,false);
  assert.equal(taskAccess({...target,archived_at:"archived"},first,{...user,role:"admin"}).move,false);
});

test("List moves only between siblings of the same status, keeping parent and assignments",()=>{
  const sibling={...child,id:6,assignees:[{id:9}]};
  const other={...child,id:7,parent_id:2};
  const started={...child,id:8,status:"in_progress"};
  const source=[...rows,sibling,started,other];
  const fields=placement(source,child,"todo",1,true);
  assert.equal(fields.after_id,6);
  assert.equal(fields.before_id,undefined);
  const tree=taskTree(previewMove(source,child.id,fields));
  assert.deepEqual(tree.get(1),[sibling,child,started]);
  assert.deepEqual(tree.get(2),[other]);
  assert.equal(placement(source,child,"in_progress",0,true),null);
  assert.equal(placement(source,child,"todo",1,false),null);
  for(const before_id of [1,7,8,99]){
    assert.equal(previewMove(source,5,{status:"todo",before_id}),source);
  }
  assert.deepEqual(taskTree(previewMove(source,1,{status:"todo",after_id:3})).get(1),[child,sibling,started]);
});

test("a stale, removed or reparented row cannot fulfil a drag",()=>{
  assert.equal(currentDrag(child,4,child,4),true);
  assert.equal(currentDrag(child,4,child,5),false);
  assert.equal(currentDrag(child,4,undefined,4),false);
  assert.equal(currentDrag(child,4,{...child,parent_id:2},4),false);
});

test("cancel before activity submission leaves the shared tree untouched",()=>{
  const task={...first,missing_activity:true};
  const source=[task,...rows.slice(1)];
  const before=structuredClone(source);
  const intent=placement(source,task,"completed",0,true);
  assert.equal(needsActivity(task,intent.status),true);
  assert.deepEqual(source,before);
  assert.deepEqual(taskTree(source).get(0),[task,second,third,running]);
});
