<?php

namespace App\Http\Requests\Attendance;

use Illuminate\Foundation\Http\FormRequest;

class CorrectionRequest extends FormRequest
{
    public function rules(): array
    {
        if ($this->isMethod('get')) {
            return [
                'date'=>'date_format:Y-m-d', 'division_id'=>'integer|min:1',
                'search'=>'string|max:100', 'page'=>'integer|min:1|max:1000000',
                'action'=>'in:manual,check_in,check_out,both,remove_checkout',
            ];
        }
        $update = $this->isMethod('patch');

        return [
            'employee_id'=>$update ? 'prohibited' : 'required|integer|min:1',
            'date'=>$update ? 'prohibited' : 'required|date_format:Y-m-d|after_or_equal:1000-01-01',
            'version'=>$update ? 'required|integer|min:0' : 'prohibited',
            'check_in'=>'required|date_format:H:i:s',
            'check_out'=>'present|nullable|date_format:H:i:s',
            'remove_checkout'=>$update ? 'sometimes|boolean' : 'prohibited',
            'reason'=>'nullable|string|max:3000',
        ];
    }

    public function messages(): array
    {
        return [
            'check_in.required'=>'Jam masuk wajib diisi.',
            'check_in.date_format'=>'Jam masuk tidak valid.',
            'check_out.date_format'=>'Jam keluar tidak valid.',
            'version.required'=>'Muat ulang data absensi.',
            'employee_id.required'=>'Pilih karyawan terlebih dahulu.',
        ];
    }
}
