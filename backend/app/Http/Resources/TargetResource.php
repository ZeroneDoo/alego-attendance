<?php

namespace App\Http\Resources;

use App\UseCases\Target\GetTargetProgressUseCase;
use Illuminate\Http\Resources\Json\JsonResource;

class TargetResource extends JsonResource
{
    public function toArray($request): array
    {
        return $this->resource->only(['id', 'code', 'title', 'description', 'priority', 'created_by', 'revision',
            'created_at', 'updated_at', 'archived_at', 'customer_id', 'category_id']) + [
                'creator' => $this->creator->only(['id', 'name']),
                'category' => $this->category?->only(['id', 'name', 'icon', 'color', 'archived_at']),
                'customer' => $this->customer?->only(['id', 'name', 'archived_at']),
                'start_date' => $this->start_date->toDateString(),
                'end_date' => $this->end_date?->toDateString(),
                'has_cover' => (bool) $this->cover_path,
                'members' => $this->members->map(fn ($a) => [
                    'id' => $a->employee_id, 'name' => $a->employee->user->name,
                    'avatar' => $a->employee->avatar, 'division' => $a->employee->division?->name,
                    'creator' => $a->employee->user_id == $this->created_by,
                ]),
                ...GetTargetProgressUseCase::summary($this->tasks),
            ];
    }
}
