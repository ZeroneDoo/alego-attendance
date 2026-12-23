<?php

namespace App\Http\Requests\Attendance;

class CheckInRequest extends AttendanceRequest
{
    public function rules(): array
    {
        return [
            'photo' => 'bail|required|file|max:5120|image|mimes:jpg,jpeg,png,webp|dimensions:max_width=4096,max_height=4096',
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'accuracy' => 'nullable|numeric|min:0',
        ];
    }

    public function messages(): array
    {
        return [
            'photo.required' => 'Foto absensi wajib diunggah.',
            'photo.image' => 'File harus berupa gambar.',
            'photo.mimes' => 'Format foto harus jpg, jpeg, png, atau webp.',
            'photo.max' => 'Ukuran foto maksimal 5 MB.',
            'photo.dimensions' => 'Lebar dan tinggi foto masing-masing maksimal 4096 piksel.',
            'latitude.numeric' => 'Latitude harus berupa angka.',
            'longitude.numeric' => 'Longitude harus berupa angka.',
            'latitude.required' => 'Latitude wajib diisi.',
            'latitude.between' => 'Latitude harus berada di antara -90 sampai 90.',
            'longitude.required' => 'Longitude wajib diisi.',
            'longitude.between' => 'Longitude harus berada di antara -180 sampai 180.',
        ];
    }
}
