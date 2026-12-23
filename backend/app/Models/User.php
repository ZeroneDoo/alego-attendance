<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    // protected $fillable = [
    //     'name',
    //     'email',
    //     'password',
    // ];
    protected $guarded = ['id'];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token','hybrid_managed','password_changed_at','password_expires_at','must_change_password',
        'google_subject',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed','must_change_password'=>'boolean','password_expires_at'=>'datetime',
            'is_active' => 'boolean',
        ];
    }

    public const ROLES = ['super_admin', 'operator', 'admin', 'employee'];

    public function managedRoles(): array
    {
        return match ($this->role) {
            'super_admin' => ['admin','employee'],
            'admin' => ['employee'],
            default => [],
        };
    }

    public function profileReady(): bool
    {
        if ($this->role === 'admin') return !$this->employee()->whereNotNull('archived_at')->exists();
        return $this->role !== 'employee' || $this->employee()->complete()->exists();
    }

    public function employee(): HasOne
    {
        return $this->hasOne(Employee::class);
    }

    public function targetAssignments(): HasMany
    {
        return $this->hasMany(
            TargetAssignment::class,
            'employee_id'
        );
    }

    public function activities(): HasMany
    {
        return $this->hasMany(Activity::class, 'employee_id');
    }

    public function attendances(): HasManyThrough
    {
        return $this->hasManyThrough(Attendance::class, Employee::class);
    }

    public function dailyReports(): HasMany
    {
        return $this->hasMany(DailyReport::class);
    }
}
