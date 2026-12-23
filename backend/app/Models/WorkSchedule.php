<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WorkSchedule extends Model
{
    public const GLOBAL_ID = 1;

    public $incrementing = false;

    protected $fillable = ['start_time', 'end_time'];

    public function hours(): array
    {
        return [
            'start_time' => substr($this->start_time, 0, 5),
            'end_time' => substr($this->end_time, 0, 5),
        ];
    }
}
