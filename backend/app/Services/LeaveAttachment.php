<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;


class LeaveAttachment
{
    public function store(UploadedFile $file): string
    {
        return app(PrivateAttachment::class)->store($file, 'employee-leaves');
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
