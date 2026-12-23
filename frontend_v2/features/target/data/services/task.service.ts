import { bffRequest } from "@/lib/api/bff-client";
import type { ApiResponse } from "@/lib/types/api-response";
import type { Page } from "../types/target";
import {taskRequest} from "../types/task";
import type { Command, LabelDefinition, Task } from "../types/task";

export const taskService = {
  page:(base:string,page:number)=>bffRequest<ApiResponse<{records:Page<Task>;revision:number}>>(base,{params:{page}}),
  labels:(id:number)=>bffRequest<ApiResponse<{labels:LabelDefinition[];revision:number}>>("targets/"+id+"/labels"),
  change(id:number,revision:number,input:Command){
    const {method,path,body}=taskRequest(revision,input);
    return bffRequest<ApiResponse<{id:number;revision:number;warnings?:string[]}>>("targets/"+id+"/"+path,{
      method,body
    });
  }
};
