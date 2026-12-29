<?php

namespace App\Interfaces;

use App\UseCases\Crm\AnalyticsFilter;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Query\Builder as Query;

interface CrmAnalyticsRepositoryInterface
{
    public function targets(AnalyticsFilter $filter): Builder;

    public function employees(AnalyticsFilter $filter): Builder;

    public function tasks(AnalyticsFilter $filter): Builder;

    public function customers(AnalyticsFilter $filter): Builder;

    public function activities(AnalyticsFilter $filter, bool $followUps = false): Query;
}
