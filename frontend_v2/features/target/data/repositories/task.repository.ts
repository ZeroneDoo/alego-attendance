import {taskService} from "../services/task.service";
import type {Task} from "../types/task";

export const tasks = {
  async list(id:number,trash:boolean) {
    const base="targets/"+id+(trash?"/trash":"/tasks");
    const {records,revision}=(await taskService.page(base,1)).data;
    const rows:Task[]=[...records.data];
    for(let page=2;page<=records.last_page;page++){
      const next=(await taskService.page(base,page)).data;
      if(next.revision!==revision) throw new Error("Daftar berubah. Muat ulang tugas.");
      rows.push(...next.records.data);
    }
    return {rows,revision};
  },
  labels:async(id:number)=>(await taskService.labels(id)).data,
  change:async(...args:Parameters<typeof taskService.change>)=>(await taskService.change(...args)).data,
};
