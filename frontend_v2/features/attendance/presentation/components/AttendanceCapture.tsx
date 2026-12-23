import { useEffect, useRef, useState } from "react";
import { Camera, MapPin } from "lucide-react";
import { ApiError } from "@/lib/types/api-error";
import { useCheckIn, useCheckOut, useTodayAttendance } from "../hooks/useAttendances";
import { actionFor, cameraError, locationData, locationError, stopCamera } from "../attendance";
import { AttendanceDialog, Failure, primary, secondary } from "./AttendanceDialog";

function LiveCamera({ capture }: { capture: (file: File) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [problem, setProblem] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let closed = false;
    let stream: MediaStream | undefined;
    const player = video.current!;
    async function open() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setProblem("Browser ini tidak mendukung kamera.");
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: "user" } });
        if (closed) return stopCamera(stream);
        player.srcObject = stream;
        stream.getVideoTracks()[0].onended = () => {
          if (!closed) setProblem("Kamera terputus.");
        };
        await player.play();
        if (!closed) setReady(true);
      } catch (error) {
        stopCamera(stream);
        if (!closed) setProblem(cameraError(error instanceof Error ? error.name : ""));
      }
    }
    void open();
    return () => { closed = true; stopCamera(stream); player.srcObject = null; };
  }, [attempt]);

  function take() {
    const player = video.current!;
    const width = player.videoWidth, height = player.videoHeight;
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1600 / Math.max(width, height));
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const context = canvas.getContext("2d");
    if (!context || !width || !height || player.readyState < 2) {
      setProblem("Kamera belum siap.");
      return;
    }
    setSaving(true);
    context.drawImage(player, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(blob => {
      if (!video.current) return;
      setSaving(false);
      if (!blob || blob.size > 5 * 1024 * 1024) return setProblem("Foto gagal diproses. Ambil ulang foto.");
      capture(new File([blob], "swafoto.jpg", { type: "image/jpeg" }));
    }, "image/jpeg", 0.88);
  }

  return <>
    <video aria-label="Pratinjau kamera" ref={video} muted playsInline autoPlay
      className="h-[32dvh] w-full rounded-xl bg-slate-900 object-contain"/>
    {problem ? <div role="alert">{problem} <button className="underline" onClick={() => {
      setProblem(""); setReady(false); setAttempt(n => n + 1);
    }}>Coba lagi</button></div> :
      <button className={secondary} disabled={!ready || saving} onClick={take}><Camera size={16}/>
        {ready ? "Ambil foto" : "Membuka kamera…"}</button>}
  </>;
}

function Preview({ file }: { file: File }) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    ref.current!.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  // eslint-disable-next-line @next/next/no-img-element -- Temporary local blob, never sent to an optimizer.
  return <img ref={ref} alt="Pratinjau swafoto" className="h-[32dvh] w-full rounded-xl bg-slate-900 object-contain"/>;
}

export default function AttendanceCapture({ action, date, close, done }: {
  action: "check-in" | "check-out"; date: string; close: () => void; done: () => void;
}) {
  const [file, setFile] = useState<File>();
  const [position, setPosition] = useState<ReturnType<typeof locationData>>(null);
  const [gpsError, setGpsError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const lock = useRef(false);
  const today = useTodayAttendance();
  const checkIn = useCheckIn(), checkOut = useCheckOut();
  const mutation = action === "check-in" ? checkIn : checkOut;
  const label = action === "check-in" ? "Check-in" : "Check-out";
  const secure = window.isSecureContext;

  useEffect(() => {
    if (!secure || !navigator.geolocation) return;
    let closed = false;
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (closed) return;
      const location = locationData(coords);
      if (location) setPosition(location);
      else setGpsError("Koordinat tidak valid.");
    }, error => {
      if (!closed) setGpsError(locationError(error.code));
    }, { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 });
    return () => { closed = true; };
  }, [attempt, secure]);

  const current = today.data?.data;
  const valid = !today.isError && current?.date === date && actionFor(current) === action;
  async function submit() {
    if (lock.current || !file || !position || !valid || blocked) return;
    lock.current = true;
    setBusy(true);
    try {
      const latest = await today.refetch();
      if (latest.isError || latest.data?.data?.date !== date || actionFor(latest.data.data) !== action) return;
      await mutation.mutateAsync({ photo: file, ...position });
      done();
    } catch (error) {
      if (error instanceof ApiError && [401, 403].includes(error.status)) setBlocked(true);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return <AttendanceDialog title={label} description="Periksa foto dan lokasi sebelum konfirmasi." close={close} busy={busy}>
    {!secure ? <p role="alert">Gunakan HTTPS atau localhost untuk mengakses kamera dan lokasi.</p> :
      <div className="space-y-3 text-sm">
        <h3 className="flex items-center gap-2 font-semibold text-primary-dark"><Camera size={17} />Foto absensi</h3>
        {file ? <><Preview file={file}/><button className={secondary} disabled={busy}
          onClick={() => setFile(undefined)}>Ambil ulang</button></> : <LiveCamera capture={setFile}/>}
        <div role="status" className="rounded-control border border-border bg-background p-3 text-slate-700">
          <h3 className="mb-1 flex items-center gap-2 font-semibold text-primary-dark"><MapPin size={16} />Lokasi</h3>
          {!navigator.geolocation ? "Browser ini tidak mendukung lokasi." : position ?
            <>Lokasi: {position.latitude.toFixed(6)}, {position.longitude.toFixed(6)}
              {position.accuracy !== undefined && <div>Akurasi ±{Math.round(position.accuracy)} m</div>}</> :
            gpsError ? <>{gpsError} <button className="underline" onClick={() => {
              setGpsError(""); setAttempt(n => n + 1);
            }}>Cari ulang lokasi</button></> : "Mencari lokasi…"}
        </div>
        {mutation.error && <Failure error={mutation.error}/>}
        {today.isError ? <Failure error={today.error} retry={() => void today.refetch()}/> :
          !valid && !busy && <p role="alert">Data absensi berubah. Tutup dan periksa absensi hari ini.</p>}
        <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-3">
          <button className={secondary} disabled={busy} onClick={close}>Batal</button>
          <button className={primary} onClick={submit} disabled={busy || blocked || !file || !position || !valid}>
            <span role="status">{busy ? "Memproses absensi…" : "Konfirmasi " + label}</span></button>
        </div>
      </div>}
  </AttendanceDialog>;
}
