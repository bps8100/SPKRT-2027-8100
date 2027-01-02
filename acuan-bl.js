// Topik pemeriksaan VPKRT-BL/BLp dari tiga halaman Buku 4.
// Kode mengacu ke komoditas di spkrt.json. Nama dan kualitas selalu dibaca dari daftar BL.
// Kelompok di bawah ini adalah alat bantu konfirmasi, bukan konsumsi yang otomatis terjadi.
export const hunian = [
  ['Milik sendiri', '0313001', 'Imputasi sewa untuk rumah yang dimiliki sendiri.'],
  ['Dinas/jabatan', '0314001', 'Periksa perkiraan sewa rumah dinas atau jabatan.'],
  ['Sewa', '0311002', 'Cocokkan biaya sewa dengan keterangan responden.'],
  ['Kontrak', '0311001', 'Periksa biaya dan periode kontrak rumah.'],
]

function bagian(judul, contoh, kode, catatan = '') {
  return { judul, contoh, kode: kode.split(' '), catatan }
}
export const kondisi = [
  {
    nama: 'Rumah tinggal',
    halaman: 1,
    simbol: 'House',
    kelompok: [
      bagian(
        'Listrik dan air',
        'Pemakaian listrik, PAM/PDAM dan air non-PAM',
        '0341001 0341002 0331001 0331004 0331005 0331002',
        'Tanyakan sumber air dan listrik serta siapa yang membayarnya. Periksa apakah tagihan sudah termasuk sewa.',
      ),
      bagian(
        'Bahan bakar dan korek api',
        'Gas LPG, minyak tanah, kayu bakar dan pemantik',
        '0342002 0342001 1129001 1129013 0431014',
        'Pilih kualitas sesuai isi tabung. Daftar BL memuat elpiji 3 kg, Blue Gaz dan Bright Gas 5,5 kg, serta Bright Gas 12 kg. Jika disebut 5 kg, cek kembali labelnya.',
      ),
      bagian(
        'Iuran lingkungan',
        'Iuran RT, sampah, kebersihan dan keamanan',
        '0334001 0332001 0322002 0322014 0333001 0333002',
        'Periksa rincian iuran gabungan agar pembayaran yang sama tidak dihitung dua kali.',
      ),
      bagian(
        'Perbaikan ringan dan upah tukang',
        'Renovasi ringan, tukang bukan mandor dan jasa instalasi',
        '0322001 0322006 0322021 0322017 0322016 0322015 0322018',
        'Untuk jasa renovasi ringan, cek kualitas 002 pada Tukang Bukan Mandor. Tanyakan apakah biaya sudah termasuk bahan.',
      ),
      bagian(
        'Bahan bangunan',
        'Semen, seng, bata, kayu, triplek, cat dan bahan lain',
        '0321020 0321029 0321003 0321002 0321024 0321013 0321014 0321018 0321012 0321006 0321005 0321019 0321017 0321010 0321015 0321028 0321016 0321058 0321025 0321022',
        'Periksa bahan untuk pemeliharaan atau perbaikan ringan. Untuk triplek, cek Kayu Lapis, kualitas 035. Bedakan dari perbaikan besar.',
      ),
      bagian(
        'Jasa rumah tangga',
        'Asisten rumah tangga, kebersihan dan perawatan taman',
        '0462001 0462007 0462004 0462005 0462008 0462010',
        'Periksa jenis pekerjaan dan bentuk upah yang diberikan.',
      ),
      bagian(
        'Telepon, internet dan TV berbayar',
        'Telepon rumah, pulsa, langganan internet dan TV kabel',
        '0721001 0722001 0723001 0724001 0729001 0723003 0729003',
        'Tanyakan apakah layanan ditagih terpisah atau dalam satu paket. Bedakan langganan dan biaya pemasangan.',
      ),
      bagian(
        'Alat listrik dan penerangan',
        'Lampu TL, LED, kabel, saklar dan stop kontak',
        '0452030 0452032 0452029 0452027 0452031 0452034 0452035',
        'Kabel, saklar, dan stop kontak terdapat dalam pilihan kualitas Alat-Alat Listrik.',
      ),
      bagian(
        'Peralatan elektronik rumah tangga',
        'Mesin cuci, kipas angin, kulkas, AC dan lainnya',
        '0431015 0432019 0431001 0431017 0432003 0432020 0432001 0431002 0431003 0714002 0433002 0433003',
        'Tanyakan pembelian atau biaya servis pada periode pencatatan. Kepemilikan barang saja tidak berarti ada pembelian baru.',
      ),
    ],
  },
  {
    nama: 'Kendaraan roda dua atau empat',
    halaman: 2,
    simbol: 'car',
    kelompok: [
      bagian(
        'Bahan bakar dan pelumas',
        'Bensin, solar dan oli mesin',
        '0622002 0622003 0622001 0622004',
        'Cocokkan bahan bakar dan pelumas dengan jenis kendaraan. Pisahkan pemakaian rumah tangga dari pemakaian usaha.',
      ),
      bagian(
        'Suku cadang dan aksesori',
        'Ban, aki, busi dan onderdil kendaraan',
        '0621001 0621002 0621003 0621004 0621007 0621008 0621009 0621010 0621041 0621021 0621019 0621031 0621025 0621026',
      ),
      bagian(
        'STNK dan SIM',
        'Biaya administrasi dan perpanjangan',
        '0624011 0624012 0624010 0624014',
        'Daftar BL mencantumkan penerbitan STNK, tanpa nama khusus untuk perpanjangan STNK. Periksa rincian bukti pembayaran dan konfirmasikan kode yang sesuai kepada pengawas. Bedakan dari pajak kendaraan.',
      ),
      bagian(
        'Servis dan cuci kendaraan',
        'Perawatan, perbaikan dan tambal ban',
        '0623001 0623004 0623002 0623003 0623011 0623006 0623017 0623018',
      ),
      bagian(
        'Parkir, tol dan sopir',
        'Biaya parkir, jalan tol, sopir pribadi atau harian',
        '0624001 0624006 0462003 0462006 0624003 0624004 0624005',
      ),
    ],
  },
  {
    nama: 'Anggota sekolah atau kuliah',
    halaman: 2,
    simbol: 'BookOpen',
    kelompok: [
      bagian(
        'SPP dan uang semester',
        'PAUD, TK, SD, SMP, SMA dan perguruan tinggi',
        '0911003 0911002 0911001 0911004 0921001 0921002 0931001',
        'Pilih jenjang pendidikan, lalu cari jenis biaya pada daftar kualitas. Misalnya, uang SPP atau semesteran perguruan tinggi ada pada kualitas 022.',
      ),
      bagian(
        'Buku pelajaran dan alat tulis',
        'Buku tulis, pensil, pulpen dan fotokopi',
        '0861002 0861003 0861004 0861001 0864002 0864005 0864006 0864004 0864001 0864009 0864003 1191001',
      ),
      bagian(
        'Seragam dan perlengkapan sekolah',
        'Seragam, tas, sepatu dan atribut',
        '0212151 0212152 0212153 0213001 0864007 0221007 0221009 0221010 0221011 0411061',
      ),
      bagian(
        'Komputer dan internet',
        'Laptop, flash disk, printer dan akses internet',
        '0713001 0713002 0713003 0715001 0713005 0713004 0723001 0722001 0725008 0725005',
      ),
      bagian(
        'Transportasi',
        'Antar jemput sekolah, angkutan umum dan ojek',
        '0632008 0632002 0632001 0632006 0632007 0632009 0631001 0631004 0634001',
      ),
      bagian(
        'Kursus dan les',
        'Bimbingan belajar, les privat dan kursus lainnya',
        '0941001 0941002 0941003 0941004 0941005 0941006 0941007 0941009',
      ),
    ],
  },
  {
    nama: 'Pria dewasa',
    halaman: 3,
    simbol: 'man',
    kelompok: [
      bagian(
        'Rambut dan perawatan pria',
        'Gunting rambut, minyak rambut, pisau cukur dan silet',
        '1113002 1112009 1112022 1111004 1113035',
      ),
      bagian(
        'Pakaian pria',
        'Kaus, kemeja, celana dan seragam kerja',
        '0212003 0212006 0212034 0212019 0212013 0212072 0212075 0212078 0212149',
      ),
      bagian('Alas kaki pria', 'Sepatu, sandal dan sepatu olahraga', '0221009 0221001 0221003 0221012'),
    ],
  },
  {
    nama: 'Perempuan di atas 10 tahun',
    halaman: 3,
    simbol: 'woman',
    kelompok: [
      bagian('Pembalut dan perawatan diri', 'Pembalut wanita dan pembalut kain', '1112003 1112030'),
      bagian(
        'Salon dan perawatan tubuh',
        'Gunting rambut, creambath, spa dan facial',
        '1113003 1113009 1113026 1113010 1113011 1113029 1113005 1113034',
      ),
      bagian('Perlengkapan kecantikan', 'Bedak, alas bedak dan lipstik', '1112005 1112004 1112008 1112058'),
      bagian(
        'Pakaian wanita',
        'Kaus, kemeja, celana, rok dan seragam',
        '0212004 0212007 0212035 0212020 0212076 0212079 0212132 0212150 0212153',
      ),
      bagian('Alas kaki wanita', 'Sepatu, sandal dan sepatu olahraga', '0221010 0221002 0221004 0221013'),
    ],
  },
  {
    nama: 'Anak-anak atau bayi',
    halaman: 3,
    simbol: 'baby',
    kelompok: [
      bagian(
        'Popok dan perlengkapan bayi',
        'Popok sekali pakai, bedak, sabun dan minyak telon',
        '1129002 1129003 0511044 1129012 1129046 1129047 1129004 0441071',
        'Daftar BL memuat minyak telon pada Obat Gosok, kualitas 012 untuk merek Nyonya Meneer. Pastikan mereknya sesuai.',
      ),
      bagian(
        'Gunting rambut dan pakaian',
        'Potong rambut anak, pakaian bayi, baju, celana dan alas kaki',
        '1113004 0212121 0212002 0212005 0212154 0212077 0221008 0221007 0221005',
      ),
      bagian(
        'Dokter dan obat-obatan',
        'Dokter anak, dokter umum, obat resep dan obat lainnya',
        '0523001 0523002 0511001 0511005 0511007 0511009 0511013 0511024 0511025 0511003',
        'Periksa jenis layanan pada bukti pembayaran. Dokter spesialis anak dan dokter umum memiliki daftar kualitas yang berbeda.',
      ),
      bagian(
        'Pengasuhan dan bantuan di rumah',
        'Baby sitter, pengasuh dan asisten rumah tangga',
        '0462002 0462001 0523023',
        'Jika sudah dicatat sebagai jasa rumah tangga, periksa agar upah yang sama tidak dihitung dua kali.',
      ),
    ],
  },
]
