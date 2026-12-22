import {bffRequest} from "@/lib/api/bff-client";
import type {ApiResponse} from "@/lib/types/api-response";
import type {Page} from "@/features/target/data/types/target";
import type {Activity,Change,Filters} from "../types/activity";

export const activityService={
  list:(path:string,params:Filters)=>bffRequest<ApiResponse<Page<Activity>>>(path,{params}),
  change:(path:string,{action,row,body,revision}:Change)=>bffRequest<ApiResponse<{
    activity_id:number;revision?:number;target?:{status:string;progress_percent:number}
  }>>(row?"activities/"+row.id:path,{
    method:action==="delete"?"DELETE":action==="edit"?"PATCH":"POST",
    body:action==="delete"?JSON.stringify({revision}):body,
  }),
};
