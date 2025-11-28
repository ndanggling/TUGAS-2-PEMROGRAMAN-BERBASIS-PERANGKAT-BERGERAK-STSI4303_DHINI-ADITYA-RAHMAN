// src/services/EndPointAccess/index.ts
import axios from "axios";

// Kelas EndPointAccess digunakan sebagai wrapper sederhana
// untuk memanggil endpoint API menggunakan library axios.
export default class EndPointAccess {
  // Properti untuk menyimpan URL endpoint yang akan dipanggil.
  theUrl: string;

  // Konstruktor menerima parameter URL dan menyimpannya ke properti theUrl.
  // Dengan cara ini, satu instance kelas bisa fokus ke satu endpoint tertentu.
  constructor(url: string) {
    this.theUrl = url;
  }

  // Metode asinkron untuk melakukan HTTP GET ke endpoint yang disimpan di theUrl.
  // Fungsi ini mengembalikan objek response dari axios,
  // sehingga data bisa diakses melalui response.data di bagian lain aplikasi.
  async getRes(): Promise<any> {
    const response = await axios.get(this.theUrl);
    return response;
  }
}
