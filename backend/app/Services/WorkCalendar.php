<?php

namespace App\Services;

use App\Interfaces\CalendarRepositoryInterface;
use Carbon\CarbonImmutable;

class WorkCalendar
{
    public function __construct(private CalendarRepositoryInterface $calendar) {}

    public function resolve(string $date): array
    {
        $day = CarbonImmutable::parse($date, DailySchedule::ZONE);
        $date = $day->toDateString();
        $days = $this->calendar->days($date);
        $holiday = $this->calendar->holiday($date);
        return $this->classify($day, $days, $holiday?->name);
    }

    public function range(string $start, string $end): \Generator
    {
        $days = $this->calendar->days($start);
        $versions = $this->calendar->versions($start, $end);
        $holidays = $this->calendar->holidayNames($start, $end);
        for ($day = CarbonImmutable::parse($start, DailySchedule::ZONE); $day->toDateString() <= $end; $day = $day->addDay()) {
            $date = $day->toDateString();
            if (isset($versions[$date])) {
                $days = json_decode($versions[$date], true, flags: JSON_THROW_ON_ERROR);
            }
            yield $date => $this->classify($day, $days, $holidays[$date] ?? null);
            if ($date === $end) {
                break;
            }
        }
    }

    private function classify(CarbonImmutable $day, ?array $days, ?string $holiday): array
    {
        $date = $day->toDateString();
        $scheduled = $days === null ? null : in_array($day->dayOfWeekIso, $days, true);

        return [
            'date' => $date,
            'scheduled_working_day' => $scheduled,
            'company_holiday' => $holiday !== null,
            'effective_working_day' => $holiday !== null ? false : $scheduled,
            'holiday_name' => $holiday,
        ];
    }
}
