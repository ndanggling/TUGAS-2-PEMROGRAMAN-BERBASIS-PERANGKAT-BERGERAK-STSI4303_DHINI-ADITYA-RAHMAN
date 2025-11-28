<template>
  <!-- Halaman utama untuk menampilkan data cuaca Jakarta -->
  <ion-page>
    <!-- Bagian header aplikasi dengan judul -->
    <ion-header translucent>
      <ion-toolbar>
        <ion-title>Weather — Jakarta (Ionic + Vue)</ion-title>
      </ion-toolbar>
    </ion-header>

    <!-- Konten utama halaman -->
    <ion-content :fullscreen="true" class="ion-padding">
      <!-- Area tombol aksi di bagian atas -->
      <div class="top-actions">
        <!-- Tombol untuk memulai pengambilan data cuaca dari API -->
        <ion-button @click="ambilData" :disabled="loading">
          Ambil Data Cuaca Jakarta
        </ion-button>

        <!-- Tombol untuk mengubah tampilan zona waktu antara UTC dan WIB -->
        <ion-button fill="clear" @click="toggleWIB">
          Tampilkan: {{ showWIB ? "WIB (UTC+7)" : "UTC" }}
        </ion-button>
      </div>

      <!-- Indikator loading saat proses ambil data API berlangsung -->
      <div v-if="loading" class="center">
        <ion-spinner name="crescent" />
        <p>Mengambil data…</p>
      </div>

      <!-- Kartu untuk menampilkan pesan error jika terjadi kegagalan request -->
      <ion-card v-if="error">
        <ion-card-header color="danger">
          <ion-card-title>Error</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          {{ error }}
        </ion-card-content>
      </ion-card>

      <!-- Kartu utama untuk menampilkan tabel data cuaca -->
      <ion-card v-if="rows.length">
        <ion-card-header>
          <!-- Judul kartu yang menampilkan jumlah entri yang ditampilkan -->
          <ion-card-title
            >Daftar Suhu per Jam (menampilkan
            {{ rows.length }} entri)</ion-card-title
          >
          <!-- Subjudul penjelasan sumber data dan koordinat Jakarta -->
          <ion-card-subtitle
            >API: open-meteo (Jakarta lat -6.2 lon 106.8)</ion-card-subtitle
          >
        </ion-card-header>
        <ion-card-content>
          <!-- Wrapper agar tabel bisa discroll horizontal di layar kecil -->
          <div class="table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  <th>No.</th>
                  <!-- Kolom waktu menyesuaikan mode tampil (UTC / WIB) -->
                  <th>Waktu ({{ showWIB ? "WIB" : "UTC" }})</th>
                  <th>Suhu (°C)</th>
                </tr>
              </thead>
              <tbody>
                <!-- Loop untuk menampilkan setiap baris data waktu dan suhu -->
                <tr v-for="(r, i) in rows" :key="r.time + '-' + i">
                  <!-- Nomor urut data -->
                  <td>{{ i + 1 }}</td>
                  <!-- Waktu yang sudah diformat oleh fungsi formatTime -->
                  <td>{{ formatTime(r.time) }}</td>
                  <!-- Suhu yang sudah dibulatkan oleh fungsi formatTemp -->
                  <td>{{ formatTemp(r.temp) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </ion-card-content>
      </ion-card>

      <!-- Pesan petunjuk ketika belum ada data yang ditampilkan -->
      <div v-else-if="!loading && !error" class="hint">
        Tekan tombol "Ambil Data Cuaca Jakarta" untuk menampilkan data.
      </div>

      <!-- Catatan kecil di bagian bawah sebagai penjelasan tambahan tentang zona waktu -->
      <div class="note">
        <p>
          <strong>Catatan:</strong> Waktu default API dalam UTC. Tombol
          "Tampilkan" mengkonversi ke WIB (UTC+7) bila aktif.
        </p>
      </div>
    </ion-content>
  </ion-page>
</template>

<script lang="ts">
import { defineComponent, ref } from "vue";
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonButton,
  IonSpinner,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
} from "@ionic/vue";
// Service khusus untuk menangani pemanggilan endpoint API cuaca
import EndPointAccess from "../services/EndPointAccess";

// Tipe data untuk satu baris tabel: berisi waktu dan suhu
type Row = { time: string; temp: number };

export default defineComponent({
  name: "Home",
  components: {
    // Registrasi komponen Ionic yang digunakan pada template
    IonContent,
    IonHeader,
    IonPage,
    IonTitle,
    IonToolbar,
    IonButton,
    IonSpinner,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
  },
  // Bagian setup menggunakan Composition API Vue
  setup() {
    // Menyimpan daftar baris data (waktu + suhu) yang akan ditampilkan di tabel
    const rows = ref<Row[]>([]);
    // Menandai apakah aplikasi sedang memproses pengambilan data dari API
    const loading = ref(false);
    // Menyimpan pesan error jika terjadi kegagalan saat memanggil API
    const error = ref<string | null>(null);
    // Menentukan apakah waktu yang ditampilkan dalam WIB (true) atau tetap UTC (false)
    const showWIB = ref(false);

    // Fungsi asinkron untuk mengambil data cuaca dari API Open-Meteo
    async function ambilData() {
      // Set state awal sebelum request: mulai loading, reset error dan data lama
      loading.value = true;
      error.value = null;
      rows.value = [];
      try {
        // Endpoint API cuaca Jakarta dengan parameter hourly temperature_2m
        const url =
          "https://api.open-meteo.com/v1/forecast?latitude=-6.2&longitude=106.8&hourly=temperature_2m";

        // Membuat instance service EndPointAccess dengan URL yang dituju
        const svc = new EndPointAccess(url);

        // Memanggil metode getRes() untuk melakukan HTTP GET ke API
        const resp = await svc.getRes();

        // Validasi: pastikan response memiliki properti hourly
        if (!resp?.data?.hourly) {
          throw new Error("Response tidak berisi data hourly");
        }

        // Mengambil array waktu dan suhu dari objek hourly
        const timeArr: string[] = resp.data.hourly.time;
        const temps: number[] = resp.data.hourly.temperature_2m;

        // Menentukan jumlah data berdasarkan minimal panjang kedua array
        const n = Math.min(timeArr.length, temps.length);

        // Menggabungkan data waktu dan suhu ke dalam array rows
        for (let i = 0; i < n; i++) {
          rows.value.push({ time: timeArr[i], temp: temps[i] });
        }

        // Catatan: bila ingin membatasi jumlah entri, bisa aktifkan slice di bawah
        // rows.value = rows.value.slice(0, 48);
      } catch (err: any) {
        // Jika terjadi kesalahan, simpan pesan error untuk ditampilkan ke user
        error.value = err?.message ?? "Gagal mengambil data";
      } finally {
        // Apapun hasilnya (sukses atau gagal), matikan indikator loading
        loading.value = false;
      }
    }

    // Fungsi untuk memformat suhu: dibulatkan 1 angka di belakang koma
    function formatTemp(t: number) {
      return `${Math.round(t * 10) / 10}`;
    }

    // Fungsi untuk memformat waktu dari format ISO menjadi lebih mudah dibaca
    function formatTime(iso: string) {
      try {
        // Membuat objek Date dari string ISO yang diberikan API
        const d = new Date(iso);
        if (showWIB.value) {
          // Jika mode WIB aktif, tambahkan offset 7 jam dari UTC
          const d2 = new Date(d.getTime() + 7 * 60 * 60 * 1000);
          // Menggunakan toISOString dan menyesuaikan agar tampil seperti "YYYY-MM-DD HH:mm:ss"
          return d2.toISOString().replace("T", " ").replace("Z", "");
        } else {
          // Jika tetap dalam UTC, hanya mengganti 'T' menjadi spasi dan menghapus 'Z'
          return iso.replace("T", " ").replace("Z", "");
        }
      } catch (e) {
        // Jika terjadi error saat parsing tanggal, tampilkan string aslinya
        return iso;
      }
    }

    // Fungsi untuk toggle tampilan waktu antara UTC dan WIB
    function toggleWIB() {
      showWIB.value = !showWIB.value;
    }

    // Mengembalikan semua variabel dan fungsi agar bisa digunakan di template
    return {
      rows,
      loading,
      error,
      ambilData,
      formatTemp,
      formatTime,
      showWIB,
      toggleWIB,
    };
  },
});
</script>

<style scoped>
/* Gaya untuk area tombol di bagian atas */
.top-actions {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 12px;
}

/* Gaya untuk memusatkan konten (misalnya saat loading) */
.center {
  display: flex;
  align-items: center;
  gap: 12px;
  justify-content: center;
  padding: 12px 0;
}

/* Membuat tabel dapat discroll secara horizontal jika layar sempit */
.table-wrapper {
  overflow-x: auto;
}

/* Gaya dasar tabel data cuaca */
.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

/* Gaya sel header dan isi tabel */
.data-table th,
.data-table td {
  border: 1px solid #ddd;
  padding: 8px;
  text-align: left;
}

/* Warna background header tabel */
.data-table thead {
  background: #f4f4f6;
}

/* Gaya teks untuk pesan petunjuk awal */
.hint {
  padding: 16px;
  color: #666;
}

/* Gaya teks catatan kecil di bagian bawah halaman */
.note {
  margin-top: 16px;
  color: #444;
  font-size: 13px;
}
</style>
