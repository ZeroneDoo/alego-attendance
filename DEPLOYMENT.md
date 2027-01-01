# Alego Attendance deployment

Rencana DOC-05B mencatat [isolasi, latihan dan persetujuan rilis](docs/development/RELEASE_STRATEGY.md). Kesiapan staging dan kemampuan pemulihan masih perlu dibuktikan.

Run from the repository root using Bash, a current Docker Engine with volume subpath support and Compose v2.35+ or v5. The default project is alego-attendance. Host Nginx forwards to loopback port 3100. Next.js calls backend over Docker DNS. Existing handlers append /api to LARAVEL_API_URL, yielding http://backend/api. Only PHP and its scheduler share the MySQL network with db. The scheduler runs the existing midnight Asia/Jakarta snapshot. Keep one replica. Jobs run synchronously.

## First installation

Check disk with `df -h` and `docker system df`. Budget for build cache, MySQL, photos and backups within the available 24 GB. Build requires registry, Composer, npm and Google Fonts access. No application secrets or public API variables are required at build time. IMAGE_TAG selects a release. All other example values apply at runtime. Keep backend/.env and frontend_v2/.env* for development only.

Generate the root .env once on each host. This accepts a missing or empty file and refuses to replace configured credentials. Keep an encrypted copy off-host. Changing MySQL variables does not rotate passwords in an existing volume.

```bash
(
  set -eu
  umask 077
  test ! -s .env
  chmod 600 .env 2>/dev/null || touch .env
  sed -e "s|^APP_KEY=.*|APP_KEY=base64:$(openssl rand -base64 32)|" \
      -e "s/^NEXTAUTH_SECRET=.*/NEXTAUTH_SECRET=$(openssl rand -hex 32)/" \
      -e "s/^MYSQL_PASSWORD=.*/MYSQL_PASSWORD=$(openssl rand -hex 32)/" \
      -e "s/^MYSQL_ROOT_PASSWORD=.*/MYSQL_ROOT_PASSWORD=$(openssl rand -hex 32)/" \
      .env.example > .env
)
```

For local testing set NEXTAUTH_URL=http://localhost:3100 and use that exact browser origin. On the VPS keep https://alegosport.id without a trailing slash. APP_URL follows it for avatar URLs. Configure optional Nominatim settings only for an approved endpoint. The default attendance font is installed in the image. Overrides must point to a readable file inside PHP.

Before first start verify the project and volume names are unused. For another isolated test use a unique COMPOSE_PROJECT_NAME and IMAGE_TAG on a host with port 3100 free. Never point migrations at a development database.

```bash
docker compose config --quiet
docker compose build --pull php frontend
docker compose up -d --wait db php
docker compose exec php php artisan migrate --force
docker compose up -d --wait
docker compose ps
docker compose exec php php artisan schedule:list
docker compose exec backend nginx -t
```

Migrations initialize the global schedule. Do not run demo seeders. The image creates public/storage and owns writable directories as www-data. The uploads volume contains both private attendance photos and public avatars. Internal Nginx mounts only the avatar directory read-only. Keep private photos behind the Laravel ownership check and BFF.

## First administrator

On a clean database run the following interactively. Substitute a real name and email. Enter a unique password from a password manager at the hidden prompt. The User model hashes it. This creates an administrative login only.

```bash
docker compose exec -e HOME=/tmp php php artisan tinker
```

```php
App\Models\User::create(['name'=>'Administrator','email'=>'admin@example.org','role'=>'super_admin','is_active'=>true,'password'=>Laravel\Prompts\password('New password', required: true)]);
exit
```

## VPS and TLS

Transfer the reviewed tracked release to a dedicated directory, excluding local secrets and data. Repeat first installation there. Verify the existing Nginx configuration has no duplicate server name and uses sites-enabled. Install the supplied HTTP template once. Preserve Certbot edits during future releases.

```bash
sudo install -m 644 deploy/nginx/alegosport.id.conf /etc/nginx/sites-available/alegosport.id
sudo ln -s /etc/nginx/sites-available/alegosport.id /etc/nginx/sites-enabled/alegosport.id
sudo nginx -t && sudo systemctl reload nginx
```

After DNS A and any AAAA records resolve to this VPS and ports 80 and 443 are reachable, run `sudo certbot --nginx -d alegosport.id --redirect` then `sudo certbot renew --dry-run`. Verify HTTPS before entering credentials. Use localhost or HTTPS for camera and location.

## Acceptance checks

Verify guests receive 401 from /api/bff/auth/me. Log in, verify the session contains no Laravel token and check profile, role restrictions, daily reports and logout. Upload a supported avatar and check its /storage/avatars/ URL while signed in. Test employee check-in and check-out with location and verify the JPEG watermark, own and admin photo access, denial for another employee and denial of direct storage paths. Check persistence after a restart, snapshot creation after midnight, proxy redirects, secure cookies and log rotation. Review `docker compose logs --tail 50` locally without sharing sensitive output.

## Backup and release updates

Schedule regular encrypted off-host backups. Pause writers for a consistent pair of backups. Simpan identitas rilis bersama metadata backup. Pisahkan rahasia konfigurasi dalam penyimpanan terenkripsi dengan pengelolaan kunci independen sesuai DOC-04. Run in Bash and check both archives before continuing.

```bash
set -eo pipefail
umask 077
dest=backups/$(date +%Y%m%d-%H%M%S)
mkdir -p "$dest"
docker compose stop frontend scheduler backend
docker compose exec -T db sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysqldump --single-transaction --no-tablespaces --set-gtid-purged=OFF -u"$MYSQL_USER" "$MYSQL_DATABASE"' | gzip > "$dest/db.sql.gz"
docker compose exec -T php tar -C storage/app -czf - . > "$dest/uploads.tar.gz"
gzip -t "$dest/db.sql.gz"
tar -tzf "$dest/uploads.tar.gz" >/dev/null
docker compose up -d --wait
```

Rehearse recovery on a separate host with fresh volumes, matching secrets and the saved release. Start db and php only. Import the decompressed SQL through the db mysql client as the application user and extract the uploads archive into /var/www/html/storage/app as www-data. Verify migration status and media before opening traffic.

For updates stage the reviewed release, set a new immutable IMAGE_TAG and build both images before downtime. Back up and keep writers stopped through migration (omit the final up above). Run `docker compose up -d --wait --force-recreate --no-deps php`, run explicit migrations, then run `docker compose up -d --wait --force-recreate frontend backend scheduler` and repeat acceptance checks. Stop if legacy daily_reports contains data requiring mapping. The daily report migration is forward-only. Revert code only with a compatible schema, otherwise recover the verified backup separately. Monitor disk growth and retain the prior working images. Never remove persistent volumes during updates.

## DOC-04 · Prasyarat rilis dan pemulihan

Panduan backup manual di atas belum menyediakan seluruh kontrol [MOD-26](docs/modules/26-backup-recovery/README.md). Perlakukan keluaran lokal sebagai staging privat. Jangan unggah salinan tanpa enkripsi. Angka ruang pada panduan awal adalah catatan historis, ukur ulang ruang, RAM, PID, thread, koneksi dan beban VPS bersama sebelum operasi. Jangan menempatkan kunci pemulihan di repositori backup.

Antarmuka masa depan `php artisan alego:backup` berstatus PROPOSED · NOT_IMPLEMENTED. Jangan mengandalkan perintah ini. Sebelum rilis pastikan versi aplikasi dan skema kompatibel, kapasitas cukup, tidak ada pekerjaan berat konflik, pasangan database dan berkas konsisten serta backup pra-deploy terverifikasi. Periksa kemampuan dekripsi, jalur rollback dan ketersediaan konfigurasi terpisah. Hentikan rilis bila perlindungan belum memadai. Ikuti [runbook terisolasi](docs/architecture/RECOVERY.md).

### Darurat bila maintenance mengunci UI · PROPOSED

Petugas infrastruktur berwenang memakai terminal host melalui jalur pemulihan terpisah. Verifikasi identitas instalasi, rilis, insiden dan status pekerjaan tulis. Pertahankan pembatasan lalu lintas umum. Periksa layanan dan jalur otorisasi Operator. Gunakan prosedur penonaktifan maintenance yang telah diuji untuk versi tersebut hanya setelah aman. Bila mekanisme belum tersedia atau verifikasi gagal, pertahankan isolasi dan eskalasikan ke pemegang akses pemulihan. Jangan menghapus data atau melewati autentikasi. Uji akses terbatas, periksa transaksi tertunda, buka layanan bertahap dan rekam audit sesudah pulih. Tidak ada perintah pemulihan khusus yang diklaim sudah tersedia.
