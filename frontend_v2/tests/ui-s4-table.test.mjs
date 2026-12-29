import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = fileURLToPath(new URL("../", import.meta.url));
const require = createRequire(import.meta.url);
const modules = new Map();

// Load the same TSX and aliases as the app without a browser or build step.
function load(path) {
  const file = path + (existsSync(path+".tsx") ? ".tsx" : ".ts");
  if (modules.has(file)) return modules.get(file);
  const code = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: { jsx:ts.JsxEmit.ReactJSX, module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022, esModuleInterop:true }
  }).outputText;
  const exports = {};
  const resolveImport = id => id.startsWith("@/") ? load(resolve(root,id.slice(2))) :
    id.startsWith(".") ? load(resolve(dirname(file),id)) : require(id);
  new Function("require","exports",code)(resolveImport,exports);
  modules.set(file,exports);
  return exports;
}

const shared = name => load(resolve(root,"components/shared/data-table",name));
const { serverPage, resize, rowId } = shared("table-state");
const { tablePage } = shared("use-table-pages");
const { DataTable } = shared("data-table");
const page = { pagination:resize(10), retry() {}, onPage() {} };
const data = [{id:15,name:"Charlie"},{id:9,name:"Alpha"},{id:28,name:"Bravo"}];
const columns = [{ accessorKey:"name", header:"Nama" }];
const markup = props => render(h(DataTable,{ ...page, label:"divisi", getRowId:rowId, data, columns, ...props }));

test("indeks, perubahan ukuran, dan ID stabil", () => {
  assert.deepEqual(serverPage({pageIndex:4,pageSize:10}),{page:5,per_page:10});
  assert.deepEqual(serverPage(resize(25)),{page:1,per_page:25});
  assert.deepEqual([...data].reverse().map(rowId),["28","9","15"]);
});

test("server tidak memotong atau mengurutkan ulang data satu halaman", () => {
  const html = markup({total:23, pagination:{pageIndex:2,pageSize:10},
    sorting:[{id:"name",desc:false}], onSortingChange() {}});
  assert.match(html,/Charlie.*Alpha.*Bravo/s);
  assert.match(html,/21–23 dari 23/);
  assert.doesNotMatch(html,/data-slot="button"[^>]*>Nama/);
  assert.match(html,/disabled=""[^>]*aria-label="Halaman berikutnya"|aria-label="Halaman berikutnya"[^>]*disabled=""/);
});

test("urutan klien diproses sebelum pagination dan menghormati visibilitas", () => {
  const html = markup({pagination:{pageIndex:0,pageSize:2}, sorting:[{id:"name",desc:false}], onSortingChange() {},
    columns:[...columns,{accessorKey:"id",header:"Identitas"}],visibility:{id:false}});
  assert.match(html,/Alpha.*Bravo/s);
  assert.doesNotMatch(html,/Charlie|Identitas/);
});

test("gulir dan navigasi eksplisit menggunakan ulang halaman API", () => {
  const pages = data.map((item,i)=>({data:{data:[item],current_page:i+1,per_page:1,total:4}}));
  const query = {data:{pages},hasNextPage:true};
  let cached;
  const paging = {params:{per_page:1}, navigate(_next,hit) { cached=hit; }};
  const loaded = tablePage(paging,query,false);
  assert.deepEqual(loaded.items,data);
  assert.equal(loaded.page.pagination.pageIndex,2);
  loaded.page.onPage({pageIndex:1,pageSize:1});
  assert.equal(cached,true);
  loaded.page.onPage({pageIndex:3,pageSize:1});
  assert.equal(cached,false);
  loaded.page.onPage(resize(25));
  assert.equal(cached,false);
  assert.deepEqual(tablePage({...paging,selected:2},query,false).items,[data[1]]);
});

test("kosong, filter, loading awal, penyegaran dan kegagalan dibedakan", () => {
  assert.match(markup({data:[]}),/Belum ada data divisi/);
  assert.match(markup({data:[],filtered:true}),/Tidak ada hasil/);
  assert.match(markup({data:[],loading:true,fetching:true}),/data-slot="skeleton"/);
  assert.match(markup({data:[],error:true}),/Coba lagi/);
  assert.match(markup({error:true}),/Charlie/);
  assert.doesNotMatch(markup({fetching:true}),/data-slot="skeleton"/);
});

test("aksi per baris hanya muncul jika diberikan", () => {
  const { RowActions } = shared("data-table-row-actions");
  const html = render(h(RowActions,{name:"Tim", detail() {}}));
  assert.match(html,/Detail Tim/);
  assert.doesNotMatch(html,/Ubah Tim|Aksi lain/);
});

test("pilot mempertahankan aksi aktif, arsip, pemulihan dan kartu seluler", () => {
  const employee = load(resolve(root,"features/employee/presentation/components/EmployeeTable")).default;
  const division = load(resolve(root,"features/division/presentation/components/DivisionTable")).default;
  const item = {id:"1",user:{name:"Tim",email:"test@example.invalid",role:"employee",is_active:true},avatar:null,employee_code:"E1"};
  const draw = archived_at => render(h(employee,{page,items:[{...item,archived_at}]}));
  assert.match(draw(null),/Ubah Tim/);
  assert.match(draw(null),/Arsipkan/);
  assert.doesNotMatch(draw("2026-01-01"),/Ubah Tim/);
  assert.match(draw("2026-01-01"),/Pulihkan/);
  const html = render(h(division,{page,items:data}));
  assert.match(html,/Detail Charlie/);
  assert.match(html,/md:hidden/);
  assert.match(html,/Hapus/);
});
