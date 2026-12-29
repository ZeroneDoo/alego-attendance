import {ListChecks,MessageSquare,Paperclip} from "lucide-react";
import {taskMetadata,type Task} from "../data/types/task";

const icons={activities:MessageSquare,attachments:Paperclip,subtasks:ListChecks};

export function TaskMetadata({task}:{task:Task}){
  const items=taskMetadata(task);
  if(!items.length) return null;
  return <span className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted tabular-nums">
    {items.map(({kind,label,value})=>{
      const Icon=icons[kind];
      return <span key={kind} role="img" aria-label={label} title={label} className="inline-flex items-center gap-1">
        <Icon size={14} aria-hidden/>{value}
      </span>;
    })}
  </span>;
}
