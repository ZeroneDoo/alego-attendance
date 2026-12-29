import {useEffect,useRef,useState} from "react";
import { ImagePreviewDialog } from "@/components/ui/ImagePreviewDialog";
import Image from "next/image";
import {Download,FileText,Upload,X} from "lucide-react";
import {uploadError,type Activity} from "../data/types/activity";

export function Attachments({row,removed=[],remove}:{row:Activity;removed?:number[];remove?:(id:number)=>void}){
  const [preview, setPreview] = useState<number>();
  return <div className="flex flex-wrap gap-2">
    {row.attachments.filter(file=>!removed.includes(file.id)).map(file=>{
      const href="/api/bff/activities/"+row.id+"/attachments/"+file.id;
      const label="Lampiran "+file.id;
      return <div key={file.id} className="flex items-center gap-1 rounded-control border border-border p-1 text-xs">
        {file.mime==="application/pdf" ? <a href={href+"?preview=1"} target="_blank" rel="noopener noreferrer" aria-label={"Pratinjau "+label}>
          <span className="flex items-center gap-1 p-2"><FileText size={16}/>PDF · {Math.ceil(file.size/1024)} KB</span></a> :
          <button type="button" aria-label={"Pratinjau "+label} onClick={()=>setPreview(file.id)}>
            <Image unoptimized src={href+"?preview=1"} alt={label} width={64} height={52} loading="lazy" className="h-14 w-16 rounded object-cover"/></button>}
        {preview===file.id && <ImagePreviewDialog title={label} src={href+"?preview=1"} close={()=>setPreview(undefined)}/>}
        <a href={href} download aria-label={"Unduh "+label} className="p-2 text-primary-dark"><Download size={16}/></a>
        {remove && <button type="button" aria-label={"Lepas "+label} className="p-2" onClick={()=>remove(file.id)}><X size={16}/></button>}
      </div>;
    })}
  </div>;
}

function LocalImage({file}:{file:File}){
  const image=useRef<HTMLImageElement>(null);
  useEffect(()=>{
    const url=URL.createObjectURL(file);
    if(image.current) image.current.src=url;
    return ()=>URL.revokeObjectURL(url);
  },[file]);
  // A local File has no public image URL.
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={image} alt={file.name} width={52} height={52} className="size-12 rounded object-cover"/>;
}

type Props={inputId?:string;row?:Activity;files:File[];setFiles:(next:File[])=>void;removed:number[];setRemoved:(ids:number[])=>void;disabled:boolean};
export function FilePicker({inputId,row,files,setFiles,removed,setRemoved,disabled}:Props){
  const [error,setError]=useState("");
  function add(input:FileList){
    if(disabled) return;
    const next=[...files,...Array.from(input)];
    const problem=uploadError((row?.attachments.length??0)-removed.length,next);
    setError(problem??"");
    if(!problem) setFiles(next);
  }
  return <fieldset className="min-w-0 space-y-2" disabled={disabled}>
    <legend className="font-semibold">Lampiran</legend>
    <label className="block rounded-control border border-dashed border-slate-300 p-3 text-xs"
      onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();add(e.dataTransfer.files);}}>
      <span className="flex items-center gap-2"><Upload size={16}/>Tarik berkas ke sini atau pilih hingga 5 berkas JPEG, PNG, WebP, PDF. Maksimal 5 MiB per berkas.</span>
      <input id={inputId} type="file" className="mt-2 block w-full file:mr-2 file:rounded-control file:bg-pale-green file:p-2 file:text-primary-dark"
        multiple accept="image/jpeg,image/png,image/webp,application/pdf" onChange={e=>{
          if(e.target.files) add(e.target.files);
          e.target.value="";
        }}/>
    </label>
    {error && <p role="alert" className="text-rose-700">{error} Pilihan baru tidak ditambahkan.</p>}
    {row && <Attachments row={row} removed={removed} remove={id=>{setRemoved([...removed,id]);setError("");}}/>}
    {!!removed.length && <button type="button" className="text-primary-dark" onClick={()=>{setRemoved(removed.slice(0,-1));setError("");}}
      disabled={files.length+(row?.attachments.length??0)-removed.length>=5}>Urungkan pelepasan terakhir ({removed.length})</button>}
    {files.map((file,i)=><div key={i} className="flex items-center gap-2 rounded-control border border-border p-2 text-xs">
      {file.type==="application/pdf"?<FileText className="shrink-0" size={22}/>:<LocalImage file={file}/>}
      <span className="min-w-0 flex-1 break-all">{file.name}</span>
      <button type="button" aria-label={"Lepas "+file.name} className="p-2" onClick={()=>{setFiles(files.filter((_,j)=>i!==j));setError("");}}><X size={16}/></button>
    </div>)}
  </fieldset>;
}
