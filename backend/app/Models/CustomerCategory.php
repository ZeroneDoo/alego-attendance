<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CustomerCategory extends Model
{
    protected $hidden = ['name_key'];

    public function setNameAttribute(string $name): void
    {
        $this->attributes['name'] = $name;
        $this->attributes['name_key'] = str($name)->squish()->lower()->toString();
    }
}
