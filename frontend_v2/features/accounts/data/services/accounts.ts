import { bffRequest } from "@/lib/api/bff-client";
import type { ApiResponse } from "@/lib/types/api-response";
import type { PaginatedResponse } from "@/lib/types";
import type { Account,Filters,Change } from "../types/account";

type Result = ApiResponse<Account>;
export const accountsService = {
  list:(params:Filters)=>bffRequest<ApiResponse<{active:number;inactive:number;accounts:PaginatedResponse<Account>}>>("/accounts",{params}),
  detail:(id:number)=>bffRequest<Result>("/accounts/"+id),
  change(input:Change){
    if(input.action==="create"){
      return bffRequest<ApiResponse<Account & {temporary_password?:string}>>("/accounts",{method:"POST",body:JSON.stringify({
        name:input.name,email:input.email,role:input.role,password:input.password
      })});
    }
    const {action,id,...fields}=input;
    return bffRequest<ApiResponse<Account & {temporary_password?:string}>>("/accounts/"+id+(action==="edit"?"":"/"+action),{
      method:action==="edit"?"PATCH":"POST",body:JSON.stringify(fields)
    });
  }
};
