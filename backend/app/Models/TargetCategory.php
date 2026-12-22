<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TargetCategory extends Model
{
    protected $hidden = ['name_key'];

    public const ICONS = ['Target', 'Briefcase', 'Building2', 'CalendarDays', 'Flag', 'Users', 'Star', 'Tag'];
}
