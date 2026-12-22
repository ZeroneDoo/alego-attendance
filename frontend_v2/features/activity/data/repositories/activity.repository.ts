import {activityService} from "../services/activity.service";
import type {Change,Filters} from "../types/activity";

export const activities={
  list:async(path:string,filters:Filters)=>(await activityService.list(path,filters)).data,
  change:async(path:string,change:Change)=>(await activityService.change(path,change)).data,
};
