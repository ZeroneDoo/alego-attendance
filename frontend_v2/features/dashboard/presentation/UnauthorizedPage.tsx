import Link from "next/link";

export default function UnauthorizedPage({ pending = false }: { pending?: boolean }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h1 className="text-lg font-bold text-slate-900">{pending ? "Fitur dalam pengembangan" : "Akses ditolak"}</h1>
      <p className="my-3 text-sm text-slate-600">{pending ? "Halaman ini belum tersedia." : "Akun Anda tidak memiliki akses ke halaman ini."}</p>
      <Link className="text-sm font-semibold text-primary hover:underline" href="/dashboard">Kembali ke dashboard</Link>
    </section>
  );
}
