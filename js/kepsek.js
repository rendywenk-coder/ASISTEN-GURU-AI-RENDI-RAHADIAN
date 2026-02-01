// Ambil data Bank Sekolah dari LocalStorage
const bankData = JSON.parse(localStorage.getItem("bankDataSekolah")) || [];

// Fungsi bantu buat tampilan List
function createItem(item) {
    const li = document.createElement("li");
    li.innerHTML = `
        <div style="margin-bottom:5px;">
            <strong>${item.mapel}</strong> (${item.kelas}) - ${item.topik}
        </div>
        <div style="font-size: 12px; color: #666;">
            👤 ${item.guru} | 📅 ${item.tanggal}
        </div>
        <button onclick="alert(\`${item.isi}\`)" style="margin-top:5px; padding:5px; font-size:12px; width:auto;">Lihat Detail</button>
    `;
    return li;
}

// 1. ISI LIST MODUL
const listModul = document.getElementById("rekapSemuaModul");
const dataModul = bankData.filter(d => d.tipe === "Modul");

if (dataModul.length === 0) listModul.innerHTML = "<p>Belum ada data modul.</p>";
else dataModul.forEach(d => listModul.appendChild(createItem(d)));

// 2. ISI LIST SOAL
const listSoal = document.getElementById("rekapSemuaSoal");
const dataSoal = bankData.filter(d => d.tipe === "Soal");

if (dataSoal.length === 0) listSoal.innerHTML = "<p>Belum ada data soal.</p>";
else dataSoal.forEach(d => listSoal.appendChild(createItem(d)));