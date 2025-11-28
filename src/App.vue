<template>
  <!-- Komponen root Ionic yang membungkus seluruh aplikasi -->
  <ion-app>
    <!-- Router outlet: tempat seluruh halaman akan dirender sesuai route -->
    <ion-router-outlet />
  </ion-app>
</template>

<script setup lang="ts">
// Import komponen root dari Ionic:
// IonApp sebagai container utama aplikasi,
// IonRouterOutlet sebagai area untuk menampilkan halaman berdasarkan route.
import { IonApp, IonRouterOutlet } from "@ionic/vue";
</script>
