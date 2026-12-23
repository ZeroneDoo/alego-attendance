<?php

namespace App\Http\Controllers\API\Target;

use App\Classes\ApiResponseClass as Api;
use App\Http\Controllers\Controller;
use App\Http\Requests\Activity\ActivityRequest;
use App\Interfaces\ActivityRepositoryInterface;
use App\Models\Activity;
use App\UseCases\Activity\ManageActivity;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

final class ActivityController extends Controller
{
    public function __construct(private ActivityRepositoryInterface $activities, private ManageActivity $manage) {}

    private function context(Request $request, array $data): array
    {
        foreach (['customer','target','task'] as $key) {
            $value = $request->route($key);
            $field = $key.'_id';
            if ($value !== null) {
                if (isset($data[$field]) && $data[$field] != $value) {
                    throw ValidationException::withMessages([$field=>'Relasi aktivitas tidak sesuai.']);
                }
                $data[$field] = (int) $value;
            }
        }
        return $data;
    }

    public function index(Request $request)
    {
        $input = $request->validate([
            'type'=>['sometimes', Rule::in(ActivityRequest::TYPES)],
            'from'=>'sometimes|date_format:Y-m-d',
            'to'=>['sometimes','date_format:Y-m-d',Rule::when($request->filled('from'), 'after_or_equal:from')],
            'created_by'=>'sometimes|integer|min:1', 'page'=>'sometimes|integer|min:1',
            'per_page'=>'sometimes|integer|between:1,50',
        ]);
        $query = $this->activities->visible($request->user(), $this->context($request, $input));
        return Api::sendResponse($query->orderByDesc('activity_date')->orderByDesc('activity_time')
            ->orderByDesc('id')->paginate($input['per_page'] ?? 15)->through($this->present(...)));
    }

    public function show(Request $request, int $id)
    {
        return Api::sendResponse($this->present($this->activities->visible($request->user())->findOrFail($id)));
    }

    private function present(Activity $activity): array
    {
        $target = $activity->target ?? $activity->assignment?->target;
        $creator = $activity->creator ?? $activity->assignment?->employee?->user;
        $avatar = $activity->created_by ? $activity->creator?->employee?->avatar : $activity->assignment?->employee?->avatar;
        $today = today('Asia/Jakarta')->toDateString();
        $due = $activity->follow_up_date;
        return $activity->only(['id','task_id','title','description','type','outcome','follow_up_notes',
            'follow_up_date','updated_by','activity_time']) + [
            'target_id'=>$target?->id, 'customer_id'=>$target?->customer_id ?? $activity->customer_id,
            'revision'=>$target?->revision, 'activity_date'=>$activity->activity_date->toDateString(),
            'created_by'=>$activity->created_by ?? $activity->assignment?->employee?->user_id,
            'creator'=>$creator ? ['name'=>$creator->name, 'avatar'=>$avatar] : null,
            'read_only'=>(bool) ($target?->archived_at || $activity->customer?->archived_at || $activity->task?->deleted_at),
            'created_at'=>$activity->created_at?->toIso8601String(), 'updated_at'=>$activity->updated_at?->toIso8601String(),
            'follow_up_status'=>!$due ? null : ($due < $today ? 'overdue' : ($due === $today ? 'due_today' : 'upcoming')),
            'attachments'=>$activity->attachments->map->only(['id','mime','size']),
        ];
    }

    public function store(ActivityRequest $request)
    {
        $data = $this->context($request, $request->validated());
        return Api::sendResponse($this->manage->execute($request->user(), $data), 'Aktivitas dicatat.', 201);
    }

    public function mutate(ActivityRequest $request, int $id)
    {
        return Api::sendResponse($this->manage->execute($request->user(), $request->validated(), $id,
            $request->isMethod('DELETE')), 'Perubahan disimpan.');
    }

    public function attachment(Request $request, int $id, int $attachment)
    {
        $activity = $this->activities->visible($request->user())->findOrFail($id);
        $file = $activity->attachments->find($attachment);
        $disk = Storage::disk('local');
        abort_unless($file && str_starts_with($file->path, 'activities/') && $disk->exists($file->path), 404);
        return $disk->response($file->path, 'lampiran.'.pathinfo($file->path, PATHINFO_EXTENSION), [
            'Content-Type'=>$file->mime, 'Cache-Control'=>'private, no-store',
            'Content-Security-Policy'=>"sandbox; default-src 'none'", 'X-Content-Type-Options'=>'nosniff',
        ], $request->boolean('preview') ? 'inline' : 'attachment');
    }
}
