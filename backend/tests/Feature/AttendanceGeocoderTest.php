<?php

namespace Tests\Feature;

use App\Repositories\AttendanceRepository;
use App\Services\AttendanceGeocoder;
use App\Services\AttendancePhotoService;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AttendanceGeocoderTest extends TestCase
{
    private AttendanceGeocoder $geo;

    protected function setUp(): void
    {
        parent::setUp();
        config(['cache.default'=>'array', 'services.attendance_geocoding.url'=>'https://geo.test/reverse',
            'services.attendance_geocoding.user_agent'=>'Alego-QA/1.0']);
        Http::preventStrayRequests();
        $this->geo = new AttendanceGeocoder();
    }

    public function test_structured_result_cache_and_original_precision_for_both_events(): void
    {
        config(['database.default'=>'sqlite','database.connections.sqlite.database'=>':memory:',
            'database.connections.sqlite.url'=>null]);
        DB::purge('sqlite');
        $this->assertSame(':memory:', DB::connection()->getDatabaseName());
        DB::statement('CREATE TEMP TABLE attendances (id INTEGER PRIMARY KEY, employee_id TEXT,
            attendance_date TEXT, status TEXT, created_at TEXT, updated_at TEXT, version INTEGER DEFAULT 1,
            check_in_at TEXT, captured_in_at TEXT, check_in_photo TEXT, check_in_address TEXT,
            check_in_latitude TEXT, check_in_longitude TEXT, manual_checkout INTEGER,
            check_out_at TEXT, captured_out_at TEXT, check_out_photo TEXT, check_out_address TEXT,
            check_out_latitude TEXT, check_out_longitude TEXT)');
        Http::fake(['geo.test/*'=>Http::response(['address'=>[
            'state'=>'Jawa Barat','road'=>'Jl. Margonda Raya','village'=>'Beji','suburb'=>' beji ',
            'city'=>'Kota Depok','city_district'=>null,'county'=>'Kota Depok',
        ],'display_name'=>'Fallback'])]);
        $repo = app(AttendanceRepository::class);
        $expected = 'Jl. Margonda Raya, Beji, Kota Depok, Jawa Barat';
        foreach (['in'=>'-6.1234567','out'=>'-6.1234568'] as $event=>$lat) {
            $key = 'check_'.$event;
            $address = $this->geo->resolve($lat, '106.7890123');
            $this->assertSame($expected, $address);
            $data = ['attendance_date'=>'2026-12-27', $key.'_address'=>$address, $key.'_photo'=>'qa.jpg',
                $key.'_latitude'=>$lat, $key.'_longitude'=>'106.7890123',
                $key.'_at'=>now()->setDate(2026,12,27)->setTime($event === 'in' ? 8 : 17, 0)];
            $record = $event === 'in' ? $repo->checkIn('1', $data) : $repo->checkOut('1', $data);
        }
        foreach (['in'=>'-6.1234567','out'=>'-6.1234568'] as $event=>$lat) {
            $this->assertSame($expected, $record->{"check_{$event}_address"});
            $this->assertSame($lat, $record->{"check_{$event}_latitude"});
            $this->assertSame('106.7890123', $record->{"check_{$event}_longitude"});
        }
        Http::assertSentCount(1);
        Http::assertSent(fn ($r) => $r->method()==='GET' && $r->hasHeader('User-Agent','Alego-QA/1.0')
            && !$r->hasHeader('Authorization') && $r->data()==['lat'=>'-6.12346','lon'=>'106.78901',
                'format'=>'jsonv2','accept-language'=>'id','addressdetails'=>1]);
        $this->travel(25)->hours();
        $this->geo->resolve('-6.1234567', '106.7890123');
        Http::assertSentCount(2);
    }

    public function test_partial_display_name_and_malformed_responses(): void
    {
        Http::fakeSequence()->push(['address'=>['road'=>null,'state'=>'Bali'],'display_name'=>'Denpasar, Bali, bali'])
            ->push(['address'=>['pedestrian'=>'Gang Uji','town'=>'Solo','suburb'=>[]]])
            ->push('{invalid')->push(['address'=>null])->push(['display_name'=>'error'],503);
        foreach (['Denpasar, Bali','Gang Uji, Solo',null,null,null] as $i=>$expected) {
            $this->assertSame($expected, $this->geo->resolve((string)$i,'100'));
            $this->travel(3)->seconds();
        }
    }

    public function test_rate_limit_and_timeout_leave_gps_as_fallback(): void
    {
        $calls = 0;
        Http::fake(function () use (&$calls) {
            if (++$calls === 1) {
                return Http::response([],429,['Retry-After'=>'90']);
            }
            throw new ConnectionException('Timeout');
        });
        $this->assertNull($this->geo->resolve('1','100'));
        $this->travel(65)->seconds();
        $this->assertNull($this->geo->resolve('2','100'));
        $this->assertSame(1,$calls);
        $this->travel(30)->seconds();
        $this->assertNull($this->geo->resolve('2','100'));
        $this->assertSame(2,$calls);
        config(['services.attendance_geocoding.url'=>null]);
        $this->assertNull($this->geo->resolve('3','100'));
    }

    public function test_long_address_adds_watermark_lines(): void
    {
        $disk = Storage::fake('local');
        $service = app(AttendancePhotoService::class);
        $height = function ($address) use ($disk,$service) {
            $path = $service->store(UploadedFile::fake()->image('qa.jpg',320,240),'qa','QA',now(),'0, 0',$address);
            return getimagesizefromstring($disk->get($path))[1];
        };
        $this->assertGreaterThan($height('Jalan Uji'), $height(str_repeat('Jalan Uji ', 15).str_repeat('W', 80)));
    }
}
