<?php

namespace App\Http\Controllers\API\Data;

use App\Classes\ApiResponseClass as Api;
use App\Http\Controllers\Controller;
use App\Http\Requests\CustomerRequest;
use App\Interfaces\CustomerRepositoryInterface;
use App\UseCases\ManageCustomers;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class CustomerController extends Controller
{
    public function __construct(private CustomerRepositoryInterface $repo, private ManageCustomers $manage) {}

    public function index(Request $request)
    {
        $filters = $request->validate([
            'search' => 'nullable|string|max:160', 'category_id' => 'nullable|integer|min:1',
            'status' => 'nullable|in:prospect,active,inactive', 'source' => ['nullable', Rule::in(CustomerRequest::SOURCES)],
            'archived' => 'boolean', 'page' => 'integer|min:1',
        ]);
        abort_if($request->user()->role === 'employee' && $request->boolean('archived'), 403);

        return Api::sendResponse($this->repo->listing($filters));
    }

    public function show(Request $request, int $id)
    {
        $actor = $request->user();
        $customer = $this->repo->customer($id, $actor);
        $customer->can_record_activity = !$customer->archived_at && ($actor->role === 'admin'
            || ($actor->role === 'employee' && $customer->newQuery()->activityContext($actor)->whereKey($id)->exists()));

        return Api::sendResponse($customer);
    }

    public function logo(Request $request, int $id)
    {
        $path = $this->repo->customer($id, $request->user())->logo_path;
        $disk = Storage::disk('local');
        abort_unless($path && $disk->exists($path), 404);

        return $disk->response($path, null, ['Cache-Control' => 'private, no-store', 'X-Content-Type-Options' => 'nosniff']);
    }

    public function save(CustomerRequest $request, ?int $id = null)
    {
        $result = $this->manage->saveCustomer($request->user(), $request->validated(), $id);

        return Api::sendResponse($result, isset($result['duplicates']) ? 'Kemungkinan duplikat.' : 'Pelanggan disimpan.',
            $id || isset($result['duplicates']) ? 200 : 201);
    }

    public function categories(Request $request)
    {
        return Api::sendResponse($this->repo->categories($request->user()->role !== 'employee'));
    }

    public function saveCategory(Request $request, ?int $id = null)
    {
        $data = $request->validate(['name' => 'required|string|max:120', 'description' => 'nullable|string|max:1000']);

        return Api::sendResponse($this->manage->saveCategory($data, $id), 'Kategori disimpan.', $id ? 200 : 201);
    }

    public function lifecycle(Request $request, int $id, string $action)
    {
        return Api::sendResponse($this->manage->lifecycle($request->user(), $id, $action, $request->is('*/customer-categories/*')));
    }
}
