# Audit Composer pra-cutover · 17 Desember 2026

Audit baca-saja backend dengan `composer --no-plugins --no-scripts audit --locked --format=json` menghasilkan kode 14 dan 82 entri pada 14 paket. Versi terpasang cocok dengan lock untuk semua paket terdampak. [Packagist](https://packagist.org/apidoc) menyediakan rentang dan severity berdasarkan ID. Ada 12 high, 55 medium dan 15 low. Dua entri khusus dev. Satu masalah dapat terhitung pada beberapa paket.

## Keputusan

- **P0 menahan cutover.** Laravel memproses JSON masuk. [GHSA-8h64-cpq2-9h2g](https://github.com/laravel/framework/security/advisories/GHSA-8h64-cpq2-9h2g) berdampak pada ketersediaan layanan sebelum autentikasi. Perbaikan khusus mulai 12.74.0. Validasi email juga dipakai login dan manajemen akun. Prioritaskan framework bersama HttpFoundation karena aplikasi menerima multipart untuk foto dan avatar. Dampak akses file CVE-2026-149603 pada alur aktual masih perlu verifikasi. Tidak dilakukan uji eksploitasi.
- [Risiko salah identitas Sanctum](https://github.com/laravel/framework/security/advisories/GHSA-vfxr-r8f8-gfmp) memerlukan resolusi awal guard dalam definisi relasi eager loading. Rute terlindungi memakai middleware autentikasi dan pemeriksaan model tidak menemukan pola ini. Belum ada bukti bypass di Alego. Uji ulang isolasi identitas, RBAC, validasi input dan unggahan setelah patch.
- **P1** segera tinjau transport JWKS, IP klien, routing, penanganan error dan alat CI. GoogleIdentity menggunakan URL tetap tanpa redirect. Risiko Guzzle tergantung handler dan proxy. TrustProxies, cache Symfony, fragmen, URL bertanda tangan dan server CLI persisten perlu dinilai sesuai deployment. Tidak ada pemeriksaan VPS. Sesi aplikasi memakai Sanctum dan NextAuth, bukan PdoSessionHandler PostgreSQL. Jalankan Pint hanya pada sumber tepercaya.
- **P2** jadwalkan parser, mail dan format waktu. Tidak ditemukan kebutuhan mail, Markdown atau YAML untuk pertukaran Google. Batasi konfigurasi dotenv ke sumber tepercaya. Naikkan prioritas bila masukan tak tepercaya mencapai jalur tersebut.

Kandidat adalah rilis stabil pertama dalam major yang sama di metadata p2 yang lolos batas require langsung dari paket terkunci dan root serta di luar seluruh rentang advisory paket saat audit. Kompatibilitas awal ini masih memerlukan resolusi dependensi lengkap, pemeriksaan platform dan regresi setelah persetujuan terpisah. Tidak ada update atau perubahan lockfile dari audit ini.

| Paket | Versi | Lingkup | Jumlah | Kandidat | Prioritas |
|---|---|---|---:|---|---|
| guzzlehttp/guzzle | 7.16.1 | Runtime | 6 | 7.19.1 | P1 |
| guzzlehttp/psr7 | 2.13.2 | Runtime | 1 | 2.13.4 | P1 |
| laravel/framework | v12.70.2 | Runtime | 29 | 12.77.0 | P0 |
| league/commonmark | 2.10.7 | Runtime | 3 | 2.10.9 | P2 |
| nesbot/carbon | 3.15.1 | Runtime | 2 | 3.15.2 | P2 |
| symfony/error-handler | v7.4.22 | Runtime | 1 | 7.4.27 | P1 |
| symfony/http-foundation | v7.4.22 | Runtime | 13 | 7.4.27 | P0 |
| symfony/http-kernel | v7.4.22 | Runtime | 8 | 7.4.27 | P1 |
| symfony/mailer | v7.4.22 | Runtime | 4 | 7.4.27 | P2 |
| symfony/mime | v7.4.22 | Runtime | 5 | 7.4.27 | P2 |
| symfony/routing | v7.4.22 | Runtime | 6 | 7.4.27 | P1 |
| vlucas/phpdotenv | v5.8.0 | Runtime | 2 | 5.8.1 | P2 |
| laravel/pint | v1.32.1 | Dev | 1 | 1.32.2 | P1 |
| symfony/yaml | v7.4.22 | Dev | 1 | 7.4.23 | P2 |

## Rincian berdasarkan paket

### guzzlehttp/guzzle

| ID | CVE | Severity | Isu |
|---|---|---|---|
| [PKSA-m2sm-vwsc-j9wy](https://github.com/guzzle/guzzle/security/advisories/GHSA-jxpx-53gf-mvvw) | — | high | Proxy request header used as the HTTP proxy on CLI application servers in guzzlehttp/guzzle |
| [PKSA-3vmw-783p-b41f](https://github.com/guzzle/guzzle/security/advisories/GHSA-q8xj-qg45-4pvq) | — | low | Response header lines misread as separate headers in guzzlehttp/guzzle |
| [PKSA-qbjw-g7cw-56zd](https://github.com/guzzle/guzzle/security/advisories/GHSA-fhrc-5gm6-wm85) | — | low | Proxy credentials disclosed to tunneled origins by the stream handler in guzzlehttp/guzzle |
| [PKSA-3rbx-zm6m-g9fw](https://github.com/guzzle/guzzle/security/advisories/GHSA-q8h8-pjjq-cq2h) | — | medium | Malformed proxy URL can silently bypass the configured proxy in guzzlehttp/guzzle |
| [PKSA-ts7w-qjfc-3p2g](https://github.com/guzzle/guzzle/security/advisories/GHSA-hpvq-6rrx-pc47) | — | medium | Malformed bracketed host can bypass host-based checks in guzzlehttp/guzzle |
| [PKSA-w3q2-571g-f8mk](https://github.com/guzzle/guzzle/security/advisories/GHSA-gqx6-m769-3x35) | — | low | URI fragments disclosed in stream handler request targets in guzzlehttp/guzzle |

### guzzlehttp/psr7

| ID | CVE | Severity | Isu |
|---|---|---|---|
| [PKSA-hrz5-55gq-w5ft](https://github.com/guzzle/psr7/security/advisories/GHSA-jwvc-hj95-82hh) | — | medium | Host Confusion via Incomplete Bracketed Host Validation in guzzlehttp/psr7 |

### laravel/framework

| ID | CVE | Severity | Isu |
|---|---|---|---|
| [PKSA-t3j2-z489-s8s7](https://github.com/laravel/framework/security/advisories/GHSA-4829-mfp9-g3rr) | — | medium | Operator injection in the two-argument form of whereRelation(), wherePivot() and whereNot() |
| [PKSA-3hwq-8887-7jyg](https://github.com/laravel/framework/security/advisories/GHSA-mgcq-m6gm-6rf9) | — | medium | TrustProxies accepts non-path X-Forwarded-Prefix values, allowing generated URLs and password reset links to point to another host |
| [PKSA-5dj2-fd25-jhbd](https://github.com/laravel/framework/security/advisories/GHSA-95r9-r7qm-3h5q) | — | medium | Memory exhaustion in validation message formatting via placeholders in wildcard array keys |
| [PKSA-wc5q-4dzj-9kcd](https://github.com/laravel/framework/security/advisories/GHSA-584h-q53v-xhgf) | — | medium | Unvalidated X-Forwarded-Prefix from trusted proxies allows URL injection into generated URLs and password-reset mail |
| [PKSA-xdzw-wz88-g4fr](https://github.com/laravel/framework/security/advisories/GHSA-ghf7-h74p-xxrm) | — | medium | Unescaped Vite asset tag attributes with trusted X-Forwarded-Prefix allow HTML injection in framework |
| [PKSA-h3t8-9js4-fnmt](https://github.com/laravel/framework/security/advisories/GHSA-fm9p-5jp3-v552) | — | medium | Open redirect bypass in RedirectResponse::enforceSameOrigin() via backslash URL parser mismatch |
| [PKSA-831d-m9yh-dqkh](https://github.com/laravel/framework/security/advisories/GHSA-58jq-583v-r2jw) | — | low | HTML attribute injection in Markdown mail when Markdown::withSecuredEncoding() is enabled |
| [PKSA-8xww-thk8-8pd2](https://github.com/laravel/framework/security/advisories/GHSA-c7rh-m4h3-jw44) | — | medium | Distinct validation rule bypass with invalid UTF-8 array keys |
| [PKSA-72qz-99bg-gc1h](https://github.com/laravel/framework/security/advisories/GHSA-jrc9-gpx2-4p3r) | — | medium | Denial of Service using the `distinct` validation rule |
| [PKSA-9k58-88tz-n56v](https://github.com/laravel/framework/security/advisories/GHSA-w89r-9vfr-qfrm) | — | medium | Input validation bypass using `distinct` empty keys |
| [PKSA-7567-ypy7-f3yn](https://github.com/laravel/framework/security/advisories/GHSA-c25c-x5r7-2v5m) | CVE-2026-142610 | high | Numeric validation can exhaust resources via extreme exponent input |
| [PKSA-ckqv-7yzv-gvdp](https://github.com/laravel/framework/security/advisories/GHSA-vfxr-r8f8-gfmp) | CVE-2026-142636 | medium | Sanctum guard can resolve the lowest-ID user when evaluated inside an eager-loaded Eloquent relation definition |
| [PKSA-sr9t-nhyt-2gqs](https://github.com/laravel/framework/security/advisories/GHSA-ch34-gjmh-c4hp) | CVE-2026-142637 | medium | Fluent Rule::exists() and Rule::unique() where() values can be interpreted as reserved predicates instead of literal values |
| [PKSA-16fm-tg19-kz9f](https://github.com/laravel/framework/security/advisories/GHSA-h84h-g58v-xg2h) | CVE-2026-142644 | medium | Quadratic regex backtracking in the decimal validation rule can cause denial of service |
| [PKSA-4zx3-v5y3-4kd2](https://github.com/laravel/framework/security/advisories/GHSA-hxc4-wvjf-r59p) | CVE-2026-142641 | medium | File validation bypass via empty input field colliding with an upload in Request::all() |
| [PKSA-c3qv-pyjx-rn63](https://github.com/laravel/framework/security/advisories/GHSA-hv67-wfqj-w9xv) | CVE-2026-142642 | medium | XSS via unescaped Stringable values in Blade component attribute bag |
| [PKSA-zqv1-wb2k-m778](https://github.com/laravel/framework/security/advisories/GHSA-cgwv-q695-mj8g) | CVE-2026-142623 | medium | Unbounded $ref chain resolution in Illuminate\JsonSchema\Deserializer allows denial of service |
| [PKSA-nrwf-drgv-dtyn](https://github.com/laravel/framework/security/advisories/GHSA-wwq3-m3j5-wv66) | CVE-2026-142643 | medium | Validation exists rule can be bypassed with integer or boolean input on MySQL/MariaDB |
| [PKSA-3x2y-3rbt-8qtd](https://github.com/laravel/framework/security/advisories/GHSA-9966-43cq-4mpr) | CVE-2026-142638 | medium | Unescaped bound attributes on Blade dynamic components that resolve to class-based components |
| [PKSA-zz6c-99qn-3hnd](https://github.com/laravel/framework/security/advisories/GHSA-5xc4-gpwg-p8wq) | CVE-2026-142626 | low | Markdown secured encoding bypassed when Blade views are cached |
| [PKSA-2jm5-zg8t-gmsk](https://github.com/laravel/framework/security/advisories/GHSA-559m-v249-7qw2) | CVE-2026-142635 | medium | IP Spoofing via Host Header in TrustProxies Middleware Forge/Vapor Auto-Detection |
| [PKSA-qvhs-ry2j-51w5](https://github.com/laravel/framework/security/advisories/GHSA-6pxv-c29g-cc5h) | CVE-2026-142634 | medium | Eloquent mass-assignment guard bypass via attribute-name normalization mismatch |
| [PKSA-nbbk-znnv-3y2b](https://github.com/laravel/framework/security/advisories/GHSA-cq3g-fj94-c8p3) | CVE-2026-142611 | medium | Empty array key validation bypass |
| [PKSA-ttj4-387d-f4dg](https://github.com/laravel/framework/security/advisories/GHSA-v5ch-g375-82r6) | CVE-2026-142645 | medium | Temporary signed URL expiration bypass |
| [PKSA-z7tc-rpn4-1cc2](https://github.com/laravel/framework/security/advisories/GHSA-6rv8-qj5v-p8ch) | CVE-2026-142647 | medium | Temporary signed URL expiration bypass via unencoded numeric-keyed route parameters |
| [PKSA-6gnv-zb3x-x4nv](https://github.com/laravel/framework/security/advisories/GHSA-f3ph-5p6j-34xr) | CVE-2026-142624 | medium | Nested sometimes validation rules skipped when value is __missing__ |
| [PKSA-xggw-63vc-6cjz](https://github.com/laravel/framework/security/advisories/GHSA-cvfq-f547-rv2g) | CVE-2026-142625 | medium | Denial of service in email validation via oversized Unicode domains |
| [PKSA-yxbx-3c9s-cjt9](https://github.com/laravel/framework/security/advisories/GHSA-63hm-g96r-2m2q) | CVE-2026-128083 | low | Task Output Injection - Concurrency Process |
| [PKSA-273f-gxck-7gpy](https://github.com/laravel/framework/security/advisories/GHSA-8h64-cpq2-9h2g) | CVE-2026-142612 | high | Denial of service via crafted JSON request body |

### league/commonmark

| ID | CVE | Severity | Isu |
|---|---|---|---|
| [PKSA-2bmm-q557-5vc9](https://github.com/thephpleague/commonmark/security/advisories/GHSA-jj45-w5cj-2hc8) | — | medium | Inefficient regular expressions allow denial of service, especially with PCRE JIT disabled |
| [PKSA-m1cp-gj4q-vmzp](https://github.com/thephpleague/commonmark/security/advisories/GHSA-h4px-59g8-q37c) | — | low | `max_delimiters_per_line` undercounted long delimiter runs |
| [PKSA-r8hh-2rbv-9n38](https://github.com/thephpleague/commonmark/security/advisories/GHSA-8q9g-2c37-97xp) | — | medium | Excessive backtracking in AttributesExtension attribute list parsing |

### nesbot/carbon

| ID | CVE | Severity | Isu |
|---|---|---|---|
| [PKSA-f7y1-63y2-26n7](https://github.com/CarbonPHP/carbon/security/advisories/GHSA-2v85-79j8-g549) | CVE-2026-141398 | medium | isoFormat() and translatedFormat() take quadratic time in the length of the format string |
| [PKSA-4m8w-st5d-6d84](https://github.com/CarbonPHP/carbon/security/advisories/GHSA-5m4p-gmwq-gpww) | CVE-2026-140253 | medium | CarbonInterval::fromString() takes quadratic time in the number of parts (CPU exhaustion from a long duration string) |

### symfony/error-handler

| ID | CVE | Severity | Isu |
|---|---|---|---|
| [PKSA-821p-g4wv-7qvd](https://symfony.com/cve-2026-149630) | CVE-2026-149630 | medium | CVE-2026-149630: "{exception}" in Exception Messages Makes ErrorListener and ErrorHandler Log the Whole Exception Once per Occurrence |

### symfony/http-foundation

| ID | CVE | Severity | Isu |
|---|---|---|---|
| [PKSA-8c2p-bf47-97n3](https://symfony.com/cve-2026-149628) | CVE-2026-149628 | high | CVE-2026-149628: Parameter Names That PHP Reads Differently Let Clients Change URIs Signed by UriSigner |
| [PKSA-zpmq-mjc2-6kzv](https://symfony.com/cve-2026-151726) | CVE-2026-151726 | high | CVE-2026-151726: PdoSessionHandler Drops the TLS Options of PostgreSQL URLs, Sending the Password in Clear to an Attacker on the Network Path |
| [PKSA-8swz-ssf5-k5gj](https://symfony.com/cve-2026-151222) | CVE-2026-151222 | medium | CVE-2026-151222: Query Strings That PHP and Request::getUri() Read Differently Let Clients Poison the HttpCache Entry of Another URL |
| [PKSA-1yx7-9v6p-cqt6](https://symfony.com/cve-2026-150267) | CVE-2026-150267 | low | CVE-2026-150267: Sessions Encrypted with SodiumMarshaller Are Stored in Plaintext When PHP Only Updates Their Timestamp |
| [PKSA-9324-b785-svmw](https://symfony.com/cve-2026-149601) | CVE-2026-149601 | medium | CVE-2026-149601: Session Handlers That Don't Lock Let a Concurrent Request Recreate a Session Destroyed by a Logout |
| [PKSA-n8ny-bp75-h811](https://symfony.com/cve-2026-149622) | CVE-2026-149622 | medium | CVE-2026-149622: Trusted Forwarded Headers Sent on Several Lines Let Clients Choose Their IP |
| [PKSA-pvfq-js7f-y1vd](https://symfony.com/cve-2026-149603) | CVE-2026-149603 | high | CVE-2026-149603: Crafted Multipart Requests Make FileBag Create Uploaded Files That Point to Any Server File |
| [PKSA-mz8x-xq3c-5zzg](https://symfony.com/cve-2026-149602) | CVE-2026-149602 | medium | CVE-2026-149602: Malformed or Long Values in a Trusted Forwarded Header Let Clients Choose Their IP |
| [PKSA-nxjs-s6hn-vb6m](https://github.com/symfony/symfony/security/advisories/GHSA-xg2q-4rrq-657q) | CVE-2026-121619 | medium | The "private_ranges" Trusted Proxies Shortcut Trusts Clients Presenting an IPv4-Mapped, 6to4, Teredo or NAT64 Address as Reverse Proxies |
| [PKSA-7b9s-mkdg-qfhs](https://symfony.com/cve-2026-133748) | CVE-2026-133748 | medium | CVE-2026-133748: NoPrivateNetworkHttpClient With Custom Subnets Lets IPv4-Mapped Addresses Through |
| [PKSA-qgp8-6q73-5w6n](https://symfony.com/cve-2026-135802) | CVE-2026-135802 | medium | CVE-2026-135802: Generated URLs Can Point to a Host Chosen by the Client |
| [PKSA-mfk7-7n9q-vfyt](https://symfony.com/cve-2026-135801) | CVE-2026-135801 | low | CVE-2026-135801: Path Rules Enforced in Front of PHP Can Be Bypassed by Appending the Path to the Script Name |
| [PKSA-24ph-xkrh-y79j](https://symfony.com/cve-2026-118514) | CVE-2026-118514 | medium | CVE-2026-118514: HEAD Requests Bypass the methods Option of security.access_control Rules and Firewalls: Incomplete Fix for CVE-2026-45075 |

### symfony/http-kernel

| ID | CVE | Severity | Isu |
|---|---|---|---|
| [PKSA-thh1-j7h2-5qrt](https://symfony.com/cve-2026-149636) | CVE-2026-149636 | medium | CVE-2026-149636: Malformed Payloads Exhaust the Memory While the Serializer Collects Denormalization Errors |
| [PKSA-26wt-g5xn-x985](https://symfony.com/cve-2026-149646) | CVE-2026-149646 | medium | CVE-2026-149646: Colliding xxh128 Digests Let One Response Body Replace the Body of Another URL in the HttpCache Store |
| [PKSA-496j-r5k5-v5rj](https://symfony.com/cve-2026-149617) | CVE-2026-149617 | high | CVE-2026-149617: HttpCache Processes ESI Tags Found in CDATA Sections, Letting Clients Exhaust the Server or Inject Markup |
| [PKSA-jdkn-5s14-sggj](https://symfony.com/cve-2026-149623) | CVE-2026-149623 | medium | CVE-2026-149623: Conditional Requests of a Client Make HttpCache Serve an Outdated Response to Everyone |
| [PKSA-82fk-r9k2-m2dx](https://symfony.com/cve-2026-149618) | CVE-2026-149618 | medium | CVE-2026-149618: HttpCache's default_ttl Option Makes Responses Marked Private Public and Serves Them to Other Clients |
| [PKSA-1mg7-jt5s-rp42](https://symfony.com/cve-2026-149630) | CVE-2026-149630 | medium | CVE-2026-149630: "{exception}" in Exception Messages Makes ErrorListener and ErrorHandler Log the Whole Exception Once per Occurrence |
| [PKSA-k1tg-4k6j-w4xf](https://symfony.com/cve-2026-133743) | CVE-2026-133743 | high | CVE-2026-133743: Inline Fragments Let Untrusted Forwarded Headers Change the URLs of asset() and absolute_url(): Incomplete Fix for CVE-2026-123339 |
| [PKSA-3gxv-7xhq-mgmz](https://github.com/symfony/symfony/security/advisories/GHSA-wg5q-m2ww-f3c9) | CVE-2026-123339 | low | Inline Fragments Let Untrusted Forwarded Headers Set the Host, Scheme and Port of the URLs Generated for the Main Request |

### symfony/mailer

| ID | CVE | Severity | Isu |
|---|---|---|---|
| [PKSA-mzwg-8xqj-5r9c](https://symfony.com/cve-2026-151733) | CVE-2026-151733 | low | CVE-2026-151733: S/MIME Encrypted Messages Reveal Their Blind Copies to the Other Recipients |
| [PKSA-79z7-fk71-yjw2](https://symfony.com/cve-2026-149610) | CVE-2026-149610 | medium | CVE-2026-149610: Bare Line Feeds in Messages Let SmtpTransport Send Content as SMTP Commands |
| [PKSA-vqxj-j8fm-1q3k](https://symfony.com/cve-2026-133751) | CVE-2026-133751 | medium | CVE-2026-133751: Mailer's require_tls Can Be Bypassed by a Man in the Middle |
| [PKSA-9r8k-3vgs-8f3v](https://symfony.com/cve-2026-133755) | CVE-2026-133755 | medium | CVE-2026-133755: Mailer Trusts Replies That a Man in the Middle Injects Right After STARTTLS |

### symfony/mime

| ID | CVE | Severity | Isu |
|---|---|---|---|
| [PKSA-1kc1-w81y-wqbk](https://symfony.com/cve-2026-149608) | CVE-2026-149608 | low | CVE-2026-149608: DkimSigner Doesn't Sign the Headers of the Body Part, Letting Recipients Change What a Signed Email Shows |
| [PKSA-1ppf-wnsj-s4hr](https://symfony.com/cve-2026-149606) | CVE-2026-149606 | high | CVE-2026-149606: Long Runs of White Space in Email Headers Make Mime Take Quadratic Time |
| [PKSA-jdbf-c13g-8q6r](https://symfony.com/cve-2026-149607) | CVE-2026-149607 | medium | CVE-2026-149607: Mime Sends Emails to Another Domain When a Valid Address Has Angle Brackets in Its Local Part |
| [PKSA-97vq-1md9-z7p4](https://symfony.com/cve-2026-149604) | CVE-2026-149604 | high | CVE-2026-149604: Invalid UTF-8 in an Email Header Makes Mime Exhaust the Memory of the Process |
| [PKSA-yccg-mxty-vx8r](https://symfony.com/cve-2026-149605) | CVE-2026-149605 | high | CVE-2026-149605: Crafted Display Names Make Mime Backtrack for Seconds When Rendering an Email |

### symfony/routing

| ID | CVE | Severity | Isu |
|---|---|---|---|
| [PKSA-t5qc-gtvd-vkhd](https://symfony.com/cve-2026-149620) | CVE-2026-149620 | medium | CVE-2026-149620: Localized Routes Spelled With {!_locale} Match Any Locale, Bypassing access_control Rules |
| [PKSA-8qgr-1ghh-b84r](https://symfony.com/cve-2026-149619) | CVE-2026-149619 | medium | CVE-2026-149619: Routes Made Only of Optional Variables Match URLs With an Empty First Segment, Bypassing access_control Rules |
| [PKSA-4zzt-jcfh-tjrm](https://symfony.com/cve-2026-149621) | CVE-2026-149621 | low | CVE-2026-149621: RedirectController Lets the Kept Query String Choose the Host of the Redirection: Incomplete Fix for CVE-2026-133754 |
| [PKSA-pbtx-4qgh-mmkh](https://symfony.com/cve-2026-133746) | CVE-2026-133746 | medium | CVE-2026-133746: UrlGenerator Can Still Generate URLs to Another Host: Incomplete Fix for CVE-2026-45065 |
| [PKSA-2vy6-qchn-f13r](https://symfony.com/cve-2026-133754) | CVE-2026-133754 | medium | CVE-2026-133754: UrlGenerator Lets Host Placeholder Values Send Generated URLs to Another Host |
| [PKSA-y8c5-1b7f-r1gj](https://symfony.com/cve-2026-118516) | CVE-2026-118516 | medium | CVE-2026-118516: Host Placeholders Can Match the Start of the Path in Compiled URL Matchers, Bypassing Path-Based Access Control |

### vlucas/phpdotenv

| ID | CVE | Severity | Isu |
|---|---|---|---|
| [PKSA-z26z-pvg7-6wn1](https://github.com/phpdotenv/phpdotenv/security/advisories/GHSA-v37r-475v-c294) | — | low | Multiline values can consume excessive CPU time in vlucas/phpdotenv |
| [PKSA-w814-cy5q-nwjc](https://github.com/phpdotenv/phpdotenv/security/advisories/GHSA-3jfq-76j9-qmgg) | — | low | Nested variable references can consume excessive CPU time in vlucas/phpdotenv |

### laravel/pint

| ID | CVE | Severity | Isu |
|---|---|---|---|
| [PKSA-dsy9-9bhh-pkx6](https://github.com/laravel/pint/security/advisories/GHSA-x3fj-vxgr-g763) | — | medium | Arbitrary file write outside the project |

### symfony/yaml

| ID | CVE | Severity | Isu |
|---|---|---|---|
| [PKSA-nktx-f1n1-b4yd](https://github.com/symfony/symfony/security/advisories/GHSA-hwfg-qwvh-2wfx) | CVE-2026-123792 | high | Exponential and Quadratic Parse Times in the YAML Parser Let a Single Document Hold a Process |

**Pembaruan 18 Desember 2026.** Temuan di atas adalah baseline. [Remediasi 4.7B.2.1](SECURITY_REMEDIATION_4_7B_2_1.md) mencatat versi akhir hasil resolver dan audit nol advisory.
