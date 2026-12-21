import {accountsService as api} from "../services/accounts";
import type {Change,Filters} from "../types/account";
import {ApiError} from "@/lib/types/api-error";

export const accountsRepository = {
  list:async(filters:Filters)=>(await api.list(filters)).data,
  detail:async(id:number)=>(await api.detail(id)).data,
  async change(input:Change){
    try {
      return (await api.change(input)).data;
    } catch(error){
      if(error instanceof ApiError && error.status<500)throw error;
      // Reconcile only observable state. A matching email cannot prove credential ownership.
      if(input.action==="create"){
        await api.list({page:1,search:input.email}).catch(()=>null);
        throw new ApiError("Pendaftaran belum terkonfirmasi. Periksa daftar akun sebelum mencoba lagi.",502);
      }
      const {data}=await api.detail(input.id);
      const applied=input.action==="role"? data.role===input.role :
        input.action==="edit"? data.name===input.name :
        input.action==="identity"?data.email===input.email&&!data.google_linked :
        input.action==="unlink"?!data.google_linked :
        data.is_active===(input.action==="reactivate");
      if(!applied) throw error;
      return data;
    }
  }
};
