<?php

namespace Database\Seeders;

use App\Models\JobVacancy;
use App\Models\Store;
use Illuminate\Database\Seeder;

class JobSeeder extends Seeder
{
    public function run(): void
    {
        $store = Store::where('slug', 'warung-bu-tini')->first();

        if (! $store) {
            $this->command?->warn('Lewati seed lowongan: toko contoh belum tersedia');

            return;
        }

        $jobs = [
            [
                'title' => 'Asisten Dapur Warung Bu Tini',
                'slug' => 'asisten-dapur-warung-bu-tini',
                'description' => 'Membantu menyiapkan bahan masakan, menata sajian, dan menjaga kebersihan dapur warung.',
                'requirements' => "Bersedia bekerja pagi\nTeliti dan bersih\nDiutamakan warga sekitar Bandung",
                'location' => 'Bandung, Jawa Barat',
                'employmentType' => 'PART_TIME',
                'positionsAvailable' => 2,
                'salaryMin' => 1500000,
                'salaryMax' => 2200000,
                'contactInfo' => '081200000001',
                'howToApply' => 'Kirim pesan singkat berisi nama dan pengalaman kerja ke nomor kontak.',
                'status' => JobVacancy::STATUS_PUBLISHED,
            ],
            [
                'title' => 'Kurir Harian Kopi Gerobak Asep',
                'slug' => 'kurir-harian-kopi-gerobak-asep',
                'description' => 'Mengantar pesanan kopi ke kantor dan pelanggan di area Dago dan sekitarnya.',
                'requirements' => "Memiliki kendaraan sendiri\nRamah dan tepat waktu",
                'location' => 'Dago, Bandung',
                'employmentType' => 'FREELANCE',
                'positionsAvailable' => 1,
                'salaryMin' => 100000,
                'salaryMax' => 150000,
                'contactInfo' => '081200000002',
                'howToApply' => 'Hubungi nomor kontak pada jam 08.00-15.00.',
                'status' => JobVacancy::STATUS_PUBLISHED,
            ],
            [
                'title' => 'Staf Laundry Kilat Cimahi',
                'slug' => 'staf-laundry-kilat-cimahi',
                'description' => 'Menangani pencucian, pengeringan, dan pelipatan pakaian pelanggan laundry.',
                'requirements' => "Teliti\nMampu bekerja shift",
                'location' => 'Cimahi, Jawa Barat',
                'employmentType' => 'CONTRACT',
                'positionsAvailable' => 1,
                'salaryMin' => 1800000,
                'salaryMax' => null,
                'contactInfo' => '081200000003',
                'howToApply' => 'Datang langsung ke alamat toko atau hubungi nomor kontak.',
                'status' => JobVacancy::STATUS_PUBLISHED,
            ],
            [
                'title' => 'Pengrajin Anyaman (Draft)',
                'slug' => 'pengrajin-anyaman-draft',
                'description' => 'Lowongan contoh berstatus draft untuk menguji alur pengelolaan penjual.',
                'requirements' => 'Bersedia belajar anyaman bambu',
                'location' => 'Bandung, Jawa Barat',
                'employmentType' => 'FULL_TIME',
                'positionsAvailable' => 1,
                'salaryMin' => null,
                'salaryMax' => null,
                'contactInfo' => '081200000004',
                'howToApply' => 'Hubungi pemilik toko untuk uji coba.',
                'status' => JobVacancy::STATUS_DRAFT,
            ],
        ];

        foreach ($jobs as $data) {
            JobVacancy::updateOrCreate(
                ['slug' => $data['slug']],
                array_merge($data, [
                    'storeId' => $store->id,
                    'createdById' => $store->ownerId,
                    'publishedAt' => $data['status'] === JobVacancy::STATUS_PUBLISHED ? now() : null,
                ]),
            );
        }
    }
}
