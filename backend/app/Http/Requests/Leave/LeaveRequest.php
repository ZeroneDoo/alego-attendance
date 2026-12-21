<?php

namespace App\Http\Requests\Leave;

use Illuminate\Foundation\Http\FormRequest;

class LeaveRequest extends FormRequest
{
    public function rules(): array
    {
        $category = 'in:permission,sick,leave';
        $date = 'date_format:Y-m-d|before_or_equal:9999-12-31';
        $reason = 'required|string|max:3000';
        $version = ['version'=>'required|integer|min:1'];
        if ($this->is('*/cancel')) {
            return $version + ['cancellation_reason'=>$reason];
        }
        if ($this->isMethod('get') && !$this->is('*/preview')) {
            return ['search'=>'string|max:100','division_id'=>'integer|min:1','date'=>$date,
                'category'=>$category,'status'=>'in:active,cancelled','page'=>'integer|min:1|max:1000000'];
        }
        $range = ['start_date'=>'required|'.$date,'end_date'=>'required|'.$date.'|after_or_equal:start_date'];
        if ($this->isMethod('get')) {
            return $range;
        }
        return $range + [
            'category'=>'required|'.$category, 'reason'=>$reason,
            'attachment'=>'sometimes|required|file|max:5120|mimes:pdf,jpg,jpeg,png|extensions:pdf,jpg,jpeg,png',
        ] + ($this->route('id') ? $version + ['change_reason'=>$reason,'employee_id'=>'prohibited'] : ['employee_id'=>'required|integer|min:1']);
    }

    public function messages(): array
    {
        return ['end_date.after_or_equal'=>'Tanggal akhir tidak boleh sebelum tanggal mulai.',
            'attachment.*'=>'Gunakan PDF, JPEG atau PNG yang valid, maksimal 5 MiB.',
            '*.required'=>'Lengkapi semua isian wajib.'];
    }
}
