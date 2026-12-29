import {useEffect,useState,useSyncExternalStore} from "react";
import {useMutation,useQuery,useQueryClient} from "@tanstack/react-query";
import {tasks} from "../../data/repositories/task.repository";
import {createMovements} from "../../data/movement";
import {projectMove,targetScope,type Command,type Move} from "../../data/types/task";

export function useMovements(user:{id:number;role:string},id:number){
  const client=useQueryClient();
  const scope=targetScope(user);
  const key=[...scope,"tasks",id];
  const listKey=[...key,false];
  type Snapshot=Awaited<ReturnType<typeof tasks.list>>;
  const [error,notify]=useState("");
  const {mutateAsync:send}=useMutation({
    retry:false,networkMode:"always",gcTime:0,
    mutationFn:({input,revision}:{input:Move;revision:number})=>tasks.change(id,revision,input),
  });
  // Owned by the account and Target, independent of the selected workspace tab.
  const [moves]=useState(()=>createMovements({
    read:()=>client.getQueryData<Snapshot>(listKey),
    persist:(input,revision)=>send({input,revision}),
    refresh:()=>tasks.list(id,false),
    notify,
    cancelReads:()=>{void client.cancelQueries({queryKey:listKey,exact:true});},
    settle:(data,uncertain)=>{
      if(!client.getQueryState(listKey)) return;
      client.setQueryData(listKey,data);
      if(uncertain) void client.invalidateQueries({queryKey:listKey,exact:true});
      void client.invalidateQueries({queryKey:[...scope,"list"]});
      if(!client.isFetching({queryKey:[...scope,"detail",id]}))
        void client.invalidateQueries({queryKey:[...scope,"detail",id]});
    },
  },projectMove));
  const optimistic=useSyncExternalStore(moves.subscribe,moves.snapshot,moves.snapshot);
  useEffect(()=>()=> {
    if(moves.snapshot()) void client.invalidateQueries({
      queryKey:[...targetScope({id:user.id,role:user.role}),"tasks",id,false],refetchType:"none"
    });
    moves.stop();
  },[moves,client,id,user.id,user.role]);
  return {moves,optimistic,error,dismiss:()=>notify("")};
}

export function useTasks(user:{id:number;role:string},id:number,trash:boolean,paused:boolean){
  const client=useQueryClient();
  const scope=targetScope(user);
  const key=[...scope,"tasks",id];
  const listKey=[...key,trash];
  const save=useMutation({
    retry:false,networkMode:"always",
    mutationFn:({input,revision}:{input:Command;revision:number})=>tasks.change(id,revision,input),
    onSettled:()=>client.invalidateQueries({queryKey:scope}),
  });
  useEffect(()=>{
    if(paused) void client.cancelQueries({queryKey:[...targetScope({id:user.id,role:user.role}),"tasks",id,trash],exact:true});
  },[client,paused,user.id,user.role,id,trash]);
  const hold=paused||save.isPending;
  const list=useQuery({
    queryKey:listKey,queryFn:()=>tasks.list(id,trash),
    refetchInterval:trash||hold?false:30_000,refetchIntervalInBackground:false,
    refetchOnWindowFocus:!hold,refetchOnReconnect:!hold,staleTime:10_000,
    structuralSharing:(previous,next)=>{
      const current=previous as {revision:number}|undefined;
      return current && current.revision>(next as {revision:number}).revision ? previous : next;
    },
  });
  const revision=list.data?.revision;
  useEffect(()=>{
    if(trash || revision===undefined) return;
    const scope=targetScope({id:user.id,role:user.role});
    const detail=[...scope,"detail",id];
    const current=client.getQueryData<{revision:number}>(detail);
    if(current && current.revision<revision){
      for(const queryKey of [detail,[...scope,"tasks",id,"labels"]]){
        void client.invalidateQueries({queryKey},{cancelRefetch:false});
      }
    }
  },[client,id,revision,trash,user.id,user.role]);
  const labels=useQuery({queryKey:[...key,"labels"],queryFn:()=>tasks.labels(id),enabled:!trash});
  return {list,labels,save};
}
