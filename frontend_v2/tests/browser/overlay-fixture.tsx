import { createRoot } from "react-dom/client";
import { useState } from "react";
import { captureOverlayOpener, openNavigationDrawer } from "@/components/ui/dialog";
import { ImagePreviewDialog } from "@/components/ui/ImagePreviewDialog";
import Employee from "@/features/employee/presentation/components/EmployeeFormModal";
import { Menu, type RowProps } from "@/features/target/presentation/TaskRows";
import { TargetDialog } from "@/features/target/presentation/TargetDialog";
import Customer from "@/features/customer/presentation/CustomerDialog";
import { TaskDrawer } from "@/features/target/presentation/TaskDialogs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Modal } from "@/components/ui/Modal";
import { FormDialog } from "@/components/ui/FormDialog";
import { Select, SelectTrigger, SelectContent, SelectValue, SelectItem } from "@/components/ui/select";
import Division from "@/features/division/presentation/components/DivisionFormModal";
import { ActivityForm } from "@/features/activity/presentation/ActivityForm";

function Fixture() {
  const [sheet, setSheet] = useState(false);
  const [child, setChild] = useState("");
  const [alert, setAlert] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const close = () => setChild("");
  const save = async (value: string) => {
    setSaved(old => [...old, value]);
    close();
  };
  const task = {
    id:1, code:"QA", title:"Tugas QA", status:"todo", priority:"normal", created_by:1,
    labels:[], assignees:[], children_total:0, children_completed:0,
  } as unknown as RowProps["task"];
  const workspace = {
    target:{id:1, title:"Target QA", archived_at:null, members:[]},
    user:{id:1,role:"admin"}, tree:new Map(), open:()=>setSheet(true),
  } as unknown as RowProps["workspace"];
  const actions = <>
    <button id="activity" onClick={() => setChild("activity")}>Aktivitas</button>
    <button id="form" onClick={() => setChild("form")}>Form</button>
    <button id="detail" onClick={() => setChild("detail")}>Detail</button>
  </>;
  const [image, setImage] = useState(false);
  return <div onClickCapture={captureOverlayOpener}>
    <button id="employee" onClick={() => setChild("employee")}>Karyawan</button>
    <button id="customer" onClick={() => setChild("customer")}>Pelanggan</button>
    <button id="target" onClick={() => setChild("target")}>Target</button>
    <button id="navigation" onClick={event => openNavigationDrawer(document.querySelector("dialog"), event.currentTarget)}>Navigasi</button>
    <dialog data-slot="navigation-drawer"><button id="from-navigation" onClick={() => setChild("division")}>Divisi</button></dialog>
    <button id="drawer" onClick={() => setSheet(true)}>Tugas</button>
    <button id="division" onClick={() => setChild("division")}>Divisi</button>
    <Menu task={task} workspace={workspace} />
    {!sheet && actions}
    <output>{saved.join(",")}</output>
    {sheet && <TaskDrawer task={task} workspace={workspace} close={() => setSheet(false)}>
      <ScrollArea>{actions}</ScrollArea>
    </TaskDrawer>}
    {child === "employee" && <Employee isOpen mode="create" divisions={[]} onClose={close} onSubmit={data => save(data.name)} />}
    {child === "target" && <TargetDialog selection={{kind:"targets"}} close={close}
      api={{user:{id:1,role:"admin"}, manage:true, categories:{data:[]}, save:{isPending:false}} as unknown as React.ComponentProps<typeof TargetDialog>["api"]} />}
    {child === "customer" && <Customer selection={{kind:"customers"}} categories={[]} close={close}
      save={{isPending:false} as React.ComponentProps<typeof Customer>["save"]} />}
    {child === "division" && <Division isOpen mode="create" onClose={close} onSubmit={data => save(data.name)} />}
    {child === "activity" && <ActivityForm user={{id:1,role:"admin"}} context={{kind:"global"}} selection={{action:"create"}}
      close={close} save={{mutateAsync: async ({body}: {body: FormData}) => save(String(body.get("title")))} as unknown as React.ComponentProps<typeof ActivityForm>["save"]} />}
    {child === "form" && <FormDialog title="Form" close={close} busy={false} submit={form => save(String(new FormData(form).get("name")))}>
      <input aria-label="Nama" name="name" required />
      <Select name="choice"><SelectTrigger><SelectValue placeholder="Pilih" /></SelectTrigger>
        <SelectContent><SelectItem value="qa">QA</SelectItem></SelectContent>
      </Select>
      <div style={{height:900}}>Gulir</div><input aria-label="Akhir" />
    </FormDialog>}
    {child === "detail" && <Modal title="Detail" close={close}>
      <button id="preview" onClick={() => setImage(true)}>Foto</button>
      {image && <ImagePreviewDialog src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=" title="Foto QA" close={() => setImage(false)} />}
      <button id="confirm" onClick={() => setAlert(true)}>Konfirmasi</button>
      {alert && <ConfirmDialog title="Konfirmasi" description="QA" action="Lanjut" close={() => setAlert(false)} confirm={() => setAlert(false)} />}
    </Modal>}
  </div>;
}
createRoot(document.getElementById("root")!).render(<Fixture />);
