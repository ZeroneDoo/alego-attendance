<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EmployeeLeave extends Model
{
    public $timestamps = false;
    protected $hidden = ['attachment'];
    protected $fillable = ['category','start_date','end_date','reason'];
}
