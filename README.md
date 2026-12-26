# Alat urinalisis portabel, model 3D interaktif

Website untuk melihat rancangan alat pembaca strip urin (dipstik) dengan sensor warna TCS3200 dan ESP32.

![Tampilan luar alat](luar.jpg)

## Cara membuka

Unduh repo ini lewat **Code > Download ZIP**, ekstrak, lalu klik dua kali `index.html`. Tidak perlu instalasi atau internet. Tanpa internet, jenis hurufnya memakai huruf bawaan komputer.

## Yang bisa dilakukan

- Memutar dan memperbesar model, dengan empat tampilan: Utuh, Terbuka, Urai, dan Potongan.
- Menjalankan simulasi pembacaan strip, dari acuan putih dan hitam sampai kotak ke-10.
- Mengklik komponen untuk melihat nama, fungsi, dan ukurannya.

## Isi repo

| Berkas | Isi |
|---|---|
| `index.html` | Halaman dan tampilannya |
| `app.js` | Interaksi 3D dan simulasi |
| `model.js` | Bentuk alat, diekspor dari Blender |
| `three.min.js` | Pustaka [three.js](https://threejs.org) r160, lisensi MIT (`LICENSE-three.txt`) |
| `luar.jpg`, `potongan.jpg` | Gambar render |

## Catatan

Alat ini masih **rancangan** dan belum pernah dibuat atau diuji. Warna strip, nilai RGB, dan hasil di layar hanya contoh, bukan data penelitian, dan tidak boleh dipakai untuk diagnosis.
