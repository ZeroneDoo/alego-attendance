#requires -Version 7.4
using namespace System.Security.Cryptography
using namespace System.Security.Cryptography.X509Certificates

param(
    [switch]$CheckOnly,
    [ipaddress]$Address = '127.0.0.1',
    [ipaddress]$Phone
)

$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path "$PSScriptRoot/../../..").Path
$web = Join-Path $repo 'frontend_v2'
$backend = Join-Path $repo 'backend'
if (!(Test-Path "$web/.next/BUILD_ID")) { throw 'Build frontend_v2 belum tersedia.' }
if ($env:NODE_TLS_REJECT_UNAUTHORIZED -eq '0') { throw 'Validasi TLS wajib aktif.' }
if ($Address.ToString() -ne '127.0.0.1') {
    $targets = @($Address)
    if (!$CheckOnly -or $Phone) { $targets += $Phone }
    if (!$CheckOnly -and !$Phone) { throw 'IP ponsel diperlukan untuk sesi LAN.' }
    foreach ($ip in $targets) {
        if (!$ip -or $ip.ToString() -notmatch '^(192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[01])\.)') {
            throw 'Gunakan alamat privat laptop dan satu ponsel uji.'
        }
    }
    $nic = Get-NetIPAddress -IPAddress $Address.ToString() -AddressFamily IPv4
    if (($Phone -and $Phone.Equals($Address)) -or $nic.AddressState -ne 'Preferred') { throw 'Alamat LAN tidak valid.' }
}
if (Get-NetTCPConnection -State Listen | Where-Object LocalPort -in 8443,13451,18451,19361) {
    throw 'Port QA sedang dipakai. Jangan hentikan proses lain.'
}
function New-QASecret {
    return [Convert]::ToHexString([RandomNumberGenerator]::GetBytes(32))
}
function Wait-QAListener($process, $port, $ip = '127.0.0.1') {
    for ($i = 0; $i -lt 60; $i++) {
        if ($process.HasExited) { throw "Server $port gagal dimulai." }
        $socket = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
        if ($socket) {
            $owner = Get-CimInstance Win32_Process -Filter "ProcessId=$($socket.OwningProcess)"
            if ($socket.LocalAddress -ne $ip -or ($socket.OwningProcess -ne $process.Id -and
                !($port -eq 19361 -and $owner.ParentProcessId -eq $process.Id -and $owner.CommandLine.Contains($dir)))) {
                throw "Listener $port bukan milik sesi QA."
            }
            return $socket.OwningProcess
        }
        Start-Sleep -Milliseconds 300
    }
    throw "Timeout $port"
}
function New-QACertificate {
    $now = [DateTimeOffset]::UtcNow
    $issuer = [RSA]::Create(3072)
    $leaf = [RSA]::Create(2048)
    try {
        $caRequest = [CertificateRequest]::new("CN=Alego QA $tag", $issuer, 'SHA256', [RSASignaturePadding]::Pkcs1)
        $caRequest.CertificateExtensions.Add([X509BasicConstraintsExtension]::new($true,$true,0,$true))
        $caRequest.CertificateExtensions.Add([X509KeyUsageExtension]::new([X509KeyUsageFlags]::KeyCertSign,$true))
        $ca = $caRequest.CreateSelfSigned($now.AddMinutes(-5),$now.AddDays(2))
        $req = [CertificateRequest]::new("CN=$Address", $leaf, 'SHA256', [RSASignaturePadding]::Pkcs1)
        $san = [SubjectAlternativeNameBuilder]::new()
        $san.AddIpAddress($Address)
        $req.CertificateExtensions.Add($san.Build())
        $req.CertificateExtensions.Add([X509BasicConstraintsExtension]::new($false,$false,0,$true))
        $usage = [OidCollection]::new()
        [void]$usage.Add([Oid]::new('1.3.6.1.5.5.7.3.1'))
        $req.CertificateExtensions.Add([X509EnhancedKeyUsageExtension]::new($usage,$false))
        $cert = $req.Create($ca,$now.AddMinutes(-4),$now.AddDays(1),[RandomNumberGenerator]::GetBytes(16))
        [IO.File]::WriteAllBytes("$dir/Alego-QA-$tag.cer",$ca.RawData)
        $ca.ExportCertificatePem() | Set-Content "$dir/ca.pem" -Encoding ascii
        $cert.ExportCertificatePem() | Set-Content "$dir/server.pem" -Encoding ascii
        $leaf.ExportPkcs8PrivateKeyPem() | Set-Content "$dir/server.key" -Encoding ascii
        Write-Host "CA publik $dir/Alego-QA-$tag.cer"
        Write-Host "SHA256 $($ca.GetCertHashString('SHA256'))"
    } finally {
        if ($ca) { $ca.Dispose() }
        $issuer.Dispose()
        $leaf.Dispose()
    }
}
$tag = [guid]::NewGuid().ToString('N').Substring(0,12)
$db = "alego_attendance_test_$tag"
if ((Get-Content "$backend/.env" -Raw).Contains($db)) { throw 'Nama database bertabrakan.' }
$dir = Join-Path $env:LOCALAPPDATA "Alego-QA\$tag"
$origin = "https://$($Address):8443"
$secret = if ($CheckOnly) { New-QASecret } else {
    [Net.NetworkCredential]::new('',(Read-Host 'Buat sandi Employee QA sementara (min. 16 karakter)' -AsSecureString)).Password
}
if ($secret.Length -lt 16) { throw 'Sandi QA terlalu pendek.' }
New-Item -ItemType Directory -Path $dir | Out-Null
$acl = Get-Acl $dir
$acl.SetAccessRuleProtection($true,$false)
$acl.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new(
    [Security.Principal.WindowsIdentity]::GetCurrent().User,'FullControl','ContainerInherit,ObjectInherit','None','Allow'))
Set-Acl $dir $acl
foreach ($folder in 'data','web','storage/app/private','storage/app/public','storage/framework/views','storage/logs') {
    New-Item -ItemType Directory -Path "$dir/$folder" | Out-Null
}
$tag | Set-Content "$dir/qa-session"
$bin = Split-Path (Get-Command mysqld.exe).Source
if ((& "$bin/mysqld.exe" --version) -notmatch '8\.0\.30') { throw 'Gunakan MySQL 8.0.30 khusus QA.' }
$oldPwd = $env:MYSQL_PWD
$mysqlArgs = @('--no-defaults','--host=127.0.0.1','--port=19361','--user=root')
$probe = New-QASecret
try {
    New-QACertificate
    & "$bin/mysqld.exe" --no-defaults --initialize "--datadir=$dir/data" "--log-error=$dir/init.log"
    if ($LASTEXITCODE) { throw 'Inisialisasi datadir baru gagal.' }
    $env:MYSQL_PWD = ((Get-Content "$dir/init.log" | Where-Object {$_ -like '*temporary password*'}) -split 'root@localhost: ')[-1].Trim()
    $mysqlServer = Start-Process "$bin/mysqld.exe" -WindowStyle Hidden -PassThru -Environment @{MYSQL_PWD=$null} -ArgumentList @(
        '--no-defaults', "--datadir=""$dir/data""", "--log-error=""$dir/server.log""", '--port=19361',
        '--bind-address=127.0.0.1','--mysqlx=OFF','--secure-file-priv=NULL')
    $mysqlPid = Wait-QAListener $mysqlServer 19361
    $adminKey = New-QASecret
    "ALTER USER CURRENT_USER() IDENTIFIED BY '$adminKey';" | & "$bin/mysql.exe" @mysqlArgs --connect-expired-password 2>$null
    if ($LASTEXITCODE) { throw 'Konfigurasi akun QA gagal.' }
    $env:MYSQL_PWD = $adminKey
    $actual = & "$bin/mysql.exe" @mysqlArgs --raw -N -e 'select @@datadir'
    if ($LASTEXITCODE -or (Resolve-Path $actual).Path.TrimEnd('\') -ne (Resolve-Path "$dir/data").Path.TrimEnd('\')) {
        throw 'Datadir salah.'
    }
    $confirmed = $true
    $dbKey = New-QASecret
    "CREATE DATABASE $db; CREATE USER 'qa_$tag'@'localhost' IDENTIFIED BY '$dbKey'; GRANT ALL ON $db.* TO 'qa_$tag'@'localhost';" |
        & "$bin/mysql.exe" @mysqlArgs 2>$null
    if ($LASTEXITCODE) { throw 'Provisioning skema QA gagal.' }
    $env:MYSQL_PWD = $null
    $backendEnv = @{
        APP_ENV='testing'; APP_DEBUG='false'; APP_CONFIG_CACHE="$dir/config.php"; APP_URL='http://127.0.0.1:18451'
        APP_KEY='base64:'+ [Convert]::ToBase64String([RandomNumberGenerator]::GetBytes(32))
        ALEGO_QA_DIR=$dir; DB_CONNECTION='mysql'; DB_PORT='19361'; DB_HOST='127.0.0.1'; DB_SOCKET=''; DB_URL=''
        DB_DATABASE=$db; DB_USERNAME="qa_$tag"; DB_PASSWORD=$dbKey; SESSION_DRIVER='array'; CACHE_STORE='array'
        QUEUE_CONNECTION='sync'; LOG_CHANNEL='null'; MAIL_MAILER='array'; QA_PASSWORD=$secret; PROBE_PASSWORD=$probe
    }
    $router = """$PSScriptRoot/laravel.php"""
    $seed = Start-Process php -WorkingDirectory $backend -WindowStyle Hidden -Environment $backendEnv -ArgumentList $router -PassThru -Wait -RedirectStandardOutput "$dir/fixture.log" -RedirectStandardError "$dir/fixture-error.log"
    if ($seed.ExitCode) { throw 'Fixture QA gagal. Periksa log lokal tanpa membagikan isinya.' }
    $backendEnv.Remove('QA_PASSWORD')
    $backendEnv.Remove('PROBE_PASSWORD')
    $php = Start-Process php -WorkingDirectory $backend -WindowStyle Hidden -Environment $backendEnv -PassThru -ArgumentList @(
        '-d','upload_max_filesize=5M','-d','post_max_size=6M','-d','display_errors=0','-S','127.0.0.1:18451','-t',"""$dir/web""",$router)
    [void](Wait-QAListener $php 18451)
    $front = @{NEXTAUTH_URL=$origin; NEXTAUTH_SECRET=(New-QASecret); LARAVEL_API_URL='http://127.0.0.1:18451'; NEXT_TELEMETRY_DISABLED='1'}
    $next = Start-Process node -WorkingDirectory $web -WindowStyle Hidden -Environment $front -PassThru -ArgumentList 'node_modules/next/dist/bin/next start -H 127.0.0.1 -p 13451'
    [void](Wait-QAListener $next 13451)
    $proxy = Start-Process node -WorkingDirectory $PSScriptRoot -WindowStyle Hidden -PassThru -ArgumentList 'https.mjs' -Environment @{
        ALEGO_QA_DIR=$dir; NEXTAUTH_URL=$origin; QA_PHONE="$Phone"
    }
    [void](Wait-QAListener $proxy 8443 $Address.ToString())
    $test = Start-Process node -WorkingDirectory $PSScriptRoot -WindowStyle Hidden -PassThru -Wait -ArgumentList 'probe.mjs' -Environment @{
        ALEGO_QA_DIR=$dir; NEXTAUTH_URL=$origin; NODE_EXTRA_CA_CERTS="$dir/ca.pem"; PROBE_PASSWORD=$probe
    } -RedirectStandardOutput "$dir/check.log" -RedirectStandardError "$dir/check-error.log"
    Get-Content "$dir/check.log" | Where-Object {$_ -match '^PASS '}
    if ($test.ExitCode) { throw 'Uji HTTPS gagal.' }
    if (!$CheckOnly) {
        Write-Host "$origin/login · Enter untuk berhenti"
        [void](Read-Host)
    }
} finally {
    foreach ($child in @($proxy,$next,$php)) {
        if ($child -and !$child.HasExited) { $child.Kill(); $child.WaitForExit() }
    }
    if ($mysqlPid -and !$mysqlServer.HasExited -and (Get-NetTCPConnection -LocalPort 19361 -State Listen -ErrorAction SilentlyContinue).OwningProcess -eq $mysqlPid) {
        if ($confirmed) {
            $env:MYSQL_PWD = $adminKey
            & "$bin/mysqladmin.exe" @mysqlArgs shutdown
        } else {
            $mysqlServer.Kill($true)
        }
    }
    $env:MYSQL_PWD = $oldPwd
    if (Test-Path -LiteralPath "$dir/server.key") {
        Remove-Item -LiteralPath "$dir/server.key"
    }
}
