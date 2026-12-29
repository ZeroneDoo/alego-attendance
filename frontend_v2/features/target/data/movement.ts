import type {Move,MoveIntent,Task,projectMove} from "./types/task";

type Snapshot={rows:Task[];revision:number};
type Adapter={
  read:()=>Snapshot|undefined;
  persist:(move:Move,revision:number)=>Promise<{revision:number}>;
  refresh:()=>Promise<Snapshot>;
  settle:(snapshot:Snapshot,uncertain:boolean)=>void;
  notify:(message:string)=>void;
  cancelReads:()=>void;
};

export function createMovements(io:Adapter,project:typeof projectMove){
  const pending:MoveIntent[]=[];
  const listeners=new Set<()=>void>();
  let sequence=0, generation=0;
  let visible:Snapshot|undefined;
  let chainStart=-1,chainEnd=-1;

  function publish(snapshot?:Snapshot){
    visible=snapshot;
    listeners.forEach(fn=>fn());
  }
  function replay(base:Snapshot){
    let rows=base.rows;
    for(const intent of pending) rows=project(rows,intent)?.rows??rows;
    publish({...base,rows});
  }
  function latest(base:Snapshot){
    const cached=io.read();
    return cached&&cached.revision>base.revision?cached:base;
  }
  async function drain(epoch:number,base:Snapshot){
    let uncertain=false;
    while(pending.length&&epoch===generation){
      base=latest(base);
      const intent=pending[0];
      const next=project(base.rows,intent);
      let reconcile=false;
      let ambiguous=false;
      if(!next) io.notify("Tujuan tugas berubah. Periksa kembali urutan dan syarat penyelesaian.");
      else if(next.rows!==base.rows){
        try{
          const result=await io.persist({action:"move",id:intent.id,fields:next.fields},base.revision);
          if(epoch!==generation) return;
          if(result.revision!==base.revision+1) reconcile=true;
          else{
            if(chainEnd!==base.revision) chainStart=base.revision;
            chainEnd=result.revision;
            // Child transitions can automatically change the parent and its progress.
            reconcile=intent.parent!==null&&base.rows.find(t=>t.id===intent.id)?.status!==next.fields.status;
            base={rows:next.rows,revision:result.revision};
          }
        }catch(error){
          if(epoch!==generation) return;
          const status=(error as {status?:number}|null)?.status;
          ambiguous=!status||status>=500||status===408;
          reconcile=ambiguous||status===409||status===403||status===404;
          io.notify(status===409?"Versi tugas berubah. Memuat urutan terbaru.":reconcile?
            "Respons tidak pasti. Memeriksa ulang tugas.":"Gagal memindahkan tugas. Perubahan tidak disimpan.");
        }
      }
      if(reconcile){
        chainStart=chainEnd=-1;
        try{
          const fresh=await io.refresh();
          if(epoch!==generation) return;
          if(fresh.revision<base.revision) throw Error();
          if(ambiguous) io.notify(project(fresh.rows,intent)?.rows===fresh.rows?"":
            "Pemindahan belum terkonfirmasi. Periksa urutan terbaru.");
          base=fresh;
        }catch{
          if(epoch!==generation) return;
          uncertain=true;
          pending.length=0;
          io.notify("Sinkronisasi gagal. Periksa daftar sebelum melanjutkan.");
          break;
        }
      }
      pending.shift();
      if(pending.length) replay(latest(base));
    }
    if(epoch!==generation) return;
    io.settle(latest(base),uncertain);
    publish();
  }
  return {
    subscribe(fn:()=>void){listeners.add(fn);return ()=>{listeners.delete(fn);};},
    snapshot:()=>visible,
    guard:(revision:number)=>revision===chainEnd?chainStart:revision,
    enqueue(move:Move,revision:number){
      const base=visible??io.read();
      const task=base?.rows.find(t=>t.id===move.id);
      if(!base||!task||base.revision!==revision) return false;
      const intent={...move,parent:task.parent_id,sequence:++sequence};
      const next=project(base.rows,intent);
      if(!next) return false;
      if(next.rows===base.rows) return true;
      pending.push(intent);
      publish({...base,rows:next.rows});
      if(pending.length===1){
        io.cancelReads();
        void drain(generation,base);
      }
      return true;
    },
    stop(){
      generation++;
      pending.length=0;
      visible=undefined;
      chainStart=chainEnd=-1;
    }
  };
}
