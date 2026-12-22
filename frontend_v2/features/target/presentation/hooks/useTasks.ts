import {useMutation,useQuery,useQueryClient} from "@tanstack/react-query";
import {tasks} from "../../data/repositories/task.repository";
import {targetScope,type Command} from "../../data/types/task";

export function useTasks(user:{id:number;role:string},id:number,trash:boolean){
  const client=useQueryClient();
  const scope=targetScope(user);
  const key=[...scope,"tasks",id];
  const list=useQuery({queryKey:[...key,trash],queryFn:()=>tasks.list(id,trash)});
  const labels=useQuery({queryKey:[...key,"labels"],queryFn:()=>tasks.labels(id),enabled:!trash});
  const save=useMutation({
    retry:false,
    mutationFn:({input,revision}:{input:Command;revision:number})=>tasks.change(id,revision,input),
    onSettled:()=>client.invalidateQueries({queryKey:scope}),
  });
  return {list,labels,save};
}
