import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";

import { IonicVue } from "@ionic/vue";

/* Core CSS required for Ionic components to work properly */
// CSS inti yang wajib untuk membuat komponen Ionic dapat dirender dengan benar.
import "@ionic/vue/css/core.css";

/* Basic CSS for apps built with Ionic */
// CSS dasar: normalisasi, struktur layout, dan tipografi default.
import "@ionic/vue/css/normalize.css";
import "@ionic/vue/css/structure.css";
import "@ionic/vue/css/typography.css";

/* Optional CSS utils that can be commented out */
// CSS utilitas tambahan yang mempermudah penataan layout dan tampilan.
import "@ionic/vue/css/padding.css";
import "@ionic/vue/css/float-elements.css";
import "@ionic/vue/css/text-alignment.css";
import "@ionic/vue/css/text-transformation.css";
import "@ionic/vue/css/flex-utils.css";
import "@ionic/vue/css/display.css";

/**
 * Ionic Dark Mode
 * -----------------------------------------------------
 * Untuk pengaturan mode gelap bawaan Ionic.
 * Pada proyek ini digunakan dark mode berbasis preferensi sistem.
 */

/* @import '@ionic/vue/css/palettes/dark.always.css'; */
/* @import '@ionic/vue/css/palettes/dark.class.css'; */
import "@ionic/vue/css/palettes/dark.system.css";

/* Theme variables */
// Variabel tema khusus aplikasi (warna utama, secondary, dll).
import "./theme/variables.css";

// Membuat instance utama aplikasi Vue dengan komponen root App.vue
const app = createApp(App)
  // Mengaktifkan plugin IonicVue agar komponen Ionic dapat digunakan
  .use(IonicVue)
  // Mengaktifkan router untuk navigasi berbasis route
  .use(router);

// Menunggu router siap (semua route terdaftar)
// lalu melakukan mount aplikasi ke elemen dengan id #app di index.html
router.isReady().then(() => {
  app.mount("#app");
});
