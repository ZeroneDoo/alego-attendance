<?php

namespace App\Services;

use Carbon\CarbonInterface;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AttendancePhotoService
{
    public function store(UploadedFile $photo, string $directory, string $name, CarbonInterface $now, string $coordinates, ?string $address = null): string
    {
        $font = config('filesystems.attendance_font');
        if (! is_readable($font) || ! function_exists('imagettftext')) {
            throw new RuntimeException('Konfigurasi watermark tidak tersedia.');
        }

        // The request bounds dimensions before decoding the untrusted upload.
        $source = @imagecreatefromstring($photo->get());
        if (! $source) {
            throw ValidationException::withMessages(['photo' => 'Foto tidak dapat dibaca.']);
        }

        $scale = min(1, 1600 / max(imagesx($source), imagesy($source)));
        $w = max(1, (int) round(imagesx($source) * $scale));
        $h = max(1, (int) round(imagesy($source) * $scale));
        $width = max(640, $w);
        $lines = mb_str_split(preg_replace('/\s+/u', ' ', $name), 26);
        $lines[] = $now->format('Y-m-d H:i:s P');
        $lines[] = 'GPS '.$coordinates;
        if ($address !== null) {
            $line = '';
            foreach (explode(' ', $address) as $word) {
                $candidate = ltrim($line.' '.$word);
                if ($line !== '' && !$this->fits($candidate, $font, $width)) {
                    $lines[] = $line;
                    $candidate = $word;
                }
                if (!$this->fits($candidate, $font, $width)) {
                    $candidate = '';
                    foreach (mb_str_split($word) as $char) {
                        if (!$this->fits($candidate.$char, $font, $width)) {
                            $lines[] = $candidate;
                            $candidate = '';
                        }
                        $candidate .= $char;
                    }
                }
                $line = $candidate;
            }
            $lines[] = $line;
            $lines[] = '© OpenStreetMap contributors';
        }

        $canvas = imagecreatetruecolor($width, $h + 12 + 28 * count($lines));
        if (! imagecopyresampled($canvas, $source, (int) (($width - $w) / 2), 0, 0, 0, $w, $h, imagesx($source), imagesy($source))) {
            throw new RuntimeException('Pemrosesan foto gagal.');
        }
        $white = imagecolorallocate($canvas, 255, 255, 255);
        foreach ($lines as $i => $line) {
            if (imagettftext($canvas, 15, 0, 12, $h + 26 + 28 * $i, $white, $font, $line) === false) {
                throw new RuntimeException('Watermark gagal dibuat.');
            }
        }

        $path = $directory.'/'.Str::uuid().'.jpg';
        $stream = fopen('php://temp', 'w+b');
        try {
            if (! imagejpeg($canvas, $stream, 90) || ! ftell($stream)) {
                throw new RuntimeException('Foto gagal dikodekan.');
            }
            rewind($stream);
            if (! Storage::disk('local')->put($path, $stream, 'private')) {
                throw new RuntimeException('Foto gagal disimpan.');
            }
        } catch (\Throwable $e) {
            $this->delete($path);
            throw $e;
        } finally {
            fclose($stream);
        }

        return $path;
    }

    public function delete(string $path): void
    {
        if (! Storage::disk('local')->delete($path)) {
            logger()->error('Pembersihan foto absensi gagal.');
        }
    }

    private function fits(string $text, string $font, int $width): bool
    {
        $box = imagettfbbox(15, 0, $font, $text);
        return $box && max($box[2], $box[4]) <= $width - 24;
    }

    public function read(?string $path, string $kind): StreamedResponse
    {
        abort_unless($path && preg_match('~^attendances/'.$kind.'/[a-f0-9-]{36}\.(jpg|jpeg|png|webp)$~iD', $path), 404);
        $disk = Storage::disk('local');
        if (! $disk->exists($path)) {
            // Compatibility with UUID files written before private storage.
            $disk = Storage::disk('public');
            abort_unless($disk->exists($path), 404);
        }
        $mime = $disk->mimeType($path);
        abort_unless(in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true), 404);

        return $disk->response($path, $kind.'.'.pathinfo($path, PATHINFO_EXTENSION), [
            'Content-Type' => $mime,
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
