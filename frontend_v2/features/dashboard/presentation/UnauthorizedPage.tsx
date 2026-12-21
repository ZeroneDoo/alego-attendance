import Link from "next/link";

export default function UnauthorizedPage({ pending = false }: { pending?: boolean }) {
  return (
    <section className="panel p-panel">
      <h1 className="text-section font-semibold">{pending ? "Fitur dalam pengembangan" : "Akses ditolak"}</h1>
      <p className="my-3 text-sm text-slate-600">{pending ? "Halaman ini belum tersedia." : "Akun Anda tidak memiliki akses ke halaman ini."}</p>
      <Link className="text-sm font-semibold text-primary-dark hover:underline" href="/dashboard">Kembali ke dashboard</Link>
    </section>
  );
}
