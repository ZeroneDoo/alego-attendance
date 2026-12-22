<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

final class ActivityAttachment extends Model
{
    protected $guarded = ['id'];
    protected $hidden = ['path'];
}
