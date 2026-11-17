<?php

namespace App\Http\Requests\Attendance;

use App\Http\Requests\ApiFormRequest;

class CheckOutRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'photo' => 'required|image|mimes:jpg,jpeg,png,webp|max:5120',
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'address' => 'nullable|string|max:1000',
        ];
    }

    public function messages(): array
    {
        return [
            'photo.required' => 'Foto absensi wajib diunggah.',
            'photo.image' => 'File harus berupa gambar.',
            'photo.mimes' => 'Format foto harus jpg, jpeg, png, atau webp.',
            'photo.max' => 'Ukuran foto maksimal 5 MB.',
            'latitude.required' => 'Latitude wajib diisi.',
            'latitude.between' => 'Latitude harus berada di antara -90 sampai 90.',
            'longitude.required' => 'Longitude wajib diisi.',
            'longitude.between' => 'Longitude harus berada di antara -180 sampai 180.',
        ];
    }
}
