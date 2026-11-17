<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\Laravel\Facades\Image;

class AttendancePhotoService
{
    public function store(
        UploadedFile $photo,
        string $directory
    ): string {
        // Membaca gambar yang diunggah
        $extension = $photo->extension() ?: 'jpg';

        $filename = Str::uuid() . '.' . $extension;

        return $photo->storeAs(
            $directory,
            $filename,
            'public'
        );
    }

    public function delete(?string $path): void
    {
        if ($path && Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
    }
}
