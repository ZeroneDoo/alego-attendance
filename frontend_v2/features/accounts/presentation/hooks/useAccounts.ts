import {useMutation,useQuery,useQueryClient} from "@tanstack/react-query";
import {accountsRepository as repository} from "../../data/repositories/accounts";
import type {Change,Filters} from "../../data/types/account";

export function useAccounts(actor:number,filters:Filters){
  return useQuery({queryKey:["accounts",actor,filters],queryFn:()=>repository.list(filters),retry:false});
}

export function useAccount(actor:number,id?:number){
  return useQuery({queryKey:["accounts",actor,id],queryFn:()=>repository.detail(id!),enabled:!!id,retry:false});
}

export function useChangeAccount(deliver:(value:string)=>void){
  const cache=useQueryClient();
  return useMutation({mutationFn:async(input:Change)=>{
    const result=await repository.change(input);
    if("temporary_password" in result && typeof result.temporary_password==="string")deliver(result.temporary_password);
    return {id:result.id};
  },retry:false,gcTime:0,
    onSettled:()=>cache.invalidateQueries()});
}
