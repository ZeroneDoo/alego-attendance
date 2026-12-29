import {useMutation,useQuery,useQueryClient} from "@tanstack/react-query";
import {activities} from "../../data/repositories/activity.repository";
import {activityKeys,timelinePath,type Actor,type Change,type Context,type Filters} from "../../data/types/activity";

export function useActivities(user:Actor,ctx:Context,filters:Filters){
  const save=useActivitySave(user,ctx);
  const path=timelinePath(ctx);
  const [scope]=activityKeys(user);
  const list=useQuery({
    queryKey:[...scope,path,filters],queryFn:()=>activities.list(path,filters),
    staleTime:0,
  });
  return {list,save};
}

export function useActivitySave(user:Actor,ctx:Context){
  const client=useQueryClient();
  const path=timelinePath(ctx);
  return useMutation({
    mutationFn:(change:Change)=>activities.change(path,change),
    retry:false,gcTime:0,networkMode:"always",
    onSettled:async(_,error,change)=>{
      const target=change.row?.target_id??(ctx.kind==="target"?ctx.target.id:null);
      await Promise.all(activityKeys(user,target).map(queryKey=>client.invalidateQueries({queryKey})));
    },
  });
}
