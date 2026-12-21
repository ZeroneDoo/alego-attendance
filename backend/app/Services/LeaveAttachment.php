<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class LeaveAttachment
{
    public function store(UploadedFile $file): string
    {
        $mime = $file->getMimeType();
        $ext = strtolower($file->getClientOriginalExtension());
        $bytes = $file->get();
        $valid = match ($mime) {
            'application/pdf' => $ext === 'pdf' && preg_match('/\A%PDF-[12]\.\d/', $bytes)
                && preg_match('/\d+\s+\d+\s+obj\b/', $bytes) && str_contains($bytes, 'endobj')
                && preg_match('/startxref\s+(\d+)\s+%%EOF\s*\z/', $bytes, $offset)
                && (int) $offset[1] > 0 && (int) $offset[1] < strlen($bytes)
                && preg_match('/^(xref\b|\d+\s+\d+\s+obj\b)/', substr($bytes, (int) $offset[1], 64)),
            'image/png','image/jpeg' => $this->image($bytes,$mime,$ext),
            default => false,
        };
        if (!$valid) {
            throw ValidationException::withMessages(['attachment'=>'Isi lampiran tidak valid atau tidak sesuai ekstensi.']);
        }
        $path = $file->storeAs('employee-leaves', bin2hex(random_bytes(24)).'.'.$ext, 'local');
        if (!$path) {
            throw new \RuntimeException('Lampiran gagal disimpan.');
        }

        return $path;
    }

    private function image(string $bytes, string $mime, string $ext): bool
    {
        $size = @getimagesizefromstring($bytes);
        return ($mime === 'image/png' ? $ext === 'png' : in_array($ext, ['jpeg','jpg'], true))
            && $size && $size['mime'] === $mime && $size[0] * $size[1] <= 25000000
            && @imagecreatefromstring($bytes) !== false;
    }

    public function download(string $path)
    {
        $disk = Storage::disk('local');
        abort_unless(str_starts_with($path,'employee-leaves/') && $disk->exists($path),404);
        return $disk->download($path,'lampiran.'.pathinfo($path,PATHINFO_EXTENSION),[
            'Cache-Control'=>'private, no-store','X-Content-Type-Options'=>'nosniff',
        ]);
    }
}
