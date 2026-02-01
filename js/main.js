// ==========================================
// 1. CEK LOGIN & SETUP
// ==========================================
const userData = JSON.parse(localStorage.getItem('guru'));

if (!userData || userData.role !== 'guru') {
    if(userData && userData.role === 'kepsek') {
        window.location.href = "kepsek.html";
    } else {
        alert("Sesi habis. Silakan login kembali.");
        window.location.href = "login.html";
    }
} else {
    document.getElementById('guruInfo').innerText = `Guru: ${userData.nama} | ${userData.sekolah}`;
}

let bankDataSekolah = JSON.parse(localStorage.getItem("bankDataSekolah")) || [];
let lastType = "";

// 🟢 Load Input Otomatis saat halaman dimuat
(function loadInputs() {
    const savedInputs = JSON.parse(localStorage.getItem('savedInputs')) || {};
    for (const key in savedInputs) {
        const element = document.getElementById(key);
        if (element) {
            element.value = savedInputs[key];
        }
    }
})();

// 🟢 Simpan Input Otomatis saat ada perubahan
document.querySelectorAll('input, select').forEach(element => {
    element.addEventListener('change', function() {
        const inputs = {};
        document.querySelectorAll('input, select').forEach(input => {
            if (input.id) {
                inputs[input.id] = input.value;
            }
        });
        localStorage.setItem('savedInputs', JSON.stringify(inputs));
    });
});

// ==========================================
// 2. FUNGSI PANGGIL AI (ANTI-ERROR & LOADING VISUAL)
// ==========================================
async function panggilAI(promptText, outputID) {
    const outputBox = document.getElementById(outputID);
    outputBox.value = "⏳ Sedang menyusun dokumen rapi...\nMohon tunggu sebentar (20-40 detik)...";
    
    // Matikan tombol saat proses
    document.querySelectorAll('button').forEach(btn => btn.disabled = true);
    
    // Simulasi Progress Bar Visual di Output Box
    let dots = 0;
    const interval = setInterval(() => {
        dots = (dots + 1) % 4;
        outputBox.value = "⏳ Menyusun Modul (Format A-Q)... " + ".".repeat(dots);
    }, 500);

    try {
        const response = await fetch("https://asisten-guru-ai.rendirahadian92.workers.dev/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ prompt: promptText })
        });

        const rawText = await response.text();
        clearInterval(interval); // Matikan loading

        try {
            const result = JSON.parse(rawText);
            
            if (result.error) {
                outputBox.value = "⚠️ Masalah Server: \n" + result.message;
            } else {
                outputBox.value = result?.choices?.[0]?.message?.content || "AI tidak menjawab.";
            }

        } catch (jsonError) {
            outputBox.value = "❌ Error Respon:\n" + rawText.substring(0, 300);
        }

    } catch (error) {
        clearInterval(interval);
        outputBox.value = "❌ Gagal Koneksi Internet: " + error.message;
    } finally {
        // Hidupkan semua tombol kembali
        document.querySelectorAll('button').forEach(btn => btn.disabled = false);
    }
}

// ==========================================
// 3. GENERATOR MODUL & SOAL
// ==========================================
async function buatModulAI() {
    const jenjang = document.getElementById('jenjang').value;
    const kelas = document.getElementById('kelas').value;
    const mapel = document.getElementById('mapel').value;
    const topik = document.getElementById('topik').value;
    const jp = document.getElementById('jp').value || "Sesuai kebutuhan";
    const metode = document.getElementById('metode').value || "PBL / PjBL";
    const kurikulum = document.getElementById('kurikulum').value;

    if (!kelas || !mapel || !topik) { alert("Lengkapi data materi!"); return; }
    lastType = "Modul";

    let prompt = "";

    // === JIKA PILIH DEEP LEARNING (FORMAT A-Q + MATERI KONKRET) ===
    if (kurikulum === "Deep Learning") {
        prompt = `
        Berperanlah sebagai Pakar Kurikulum Deep Learning Indonesia.
        Buatkan **MODUL AJAR DEEP LEARNING** yang SANGAT SPESIFIK membahas topik: **"${topik.toUpperCase()}"**.
        
        DATA:
        - Penyusun: ${userData.nama}
        - Sekolah: ${userData.sekolah}
        - Jenjang: ${jenjang} | Kelas: ${kelas}
        - Mapel: ${mapel}
        - Topik Utama: ${topik}
        - Alokasi Waktu: ${jp}
        
        INSTRUKSI PENTING PENGEMBANGAN MATERI:
        1. PECAH TOPIK "${topik}" MENJADI AKTIVITAS NYATA dan KONKRET (Contoh: Jika topik "Lokomotor", bahas secara spesifik: Jalan, Lari, Lompat).
        2. SESUAIKAN DENGAN JENJANG ${jenjang}.
        3. Setiap bagian dari A sampai Q HARUS membahas dan mengaitkan secara spesifik dengan aktivitas nyata dari topik "${topik}".

        **STRUKTUR WAJIB A-Q (Gunakan Heading Markdown):**

        # MODUL AJAR ${mapel.toUpperCase()} (DEEP LEARNING)

        ### A. Identitas Penulis
        (Nama, Sekolah, Tahun, Jenjang, Kelas, Waktu)

        ### B. 8 Dimensi Profil Kelulusan
        (Jelaskan kaitan materi ini dengan dimensi: Keimanan, Kewargaan, Penalaran Kritis, Kreativitas, Kolaborasi, Kemandirian, Kesehatan, Komunikasi)

        ### C. 7 Kegiatan Anak Indonesia Hebat
        (Tuliskan narasi guru mengecek kebiasaan pagi: Bangun, Ibadah, Olahraga, Belajar, Makan, Bermasyarakat, Tidur Cepat)

        ### D. Capaian dan Tujuan Pembelajaran
        1. CP: (Tuliskan CP yang relevan dengan ${jenjang} dan ${topik})
        2. TP: (Sebutkan tujuan spesifik mempraktikkan/menganalisis aktivitas dari topik ${topik})

        ### E. Sarana dan Prasarana
        (Alat spesifik untuk praktik ${topik})

        ### F. Target Peserta Didik
        (Peserta didik reguler/tipikal)

        ### G. Model Pembelajaran
        - Model: ${metode} (Deep Learning Approach)

        ### H. Pertanyaan Pemantik
        1. **Mindful Learning:** (Pertanyaan kesadaran saat melakukan aktivitas ${topik})
        2. **Meaningful Learning:** (Manfaat aktivitas ${topik} di kehidupan sehari-hari)
        3. **Joyful Learning:** (Hal yang menyenangkan dari praktik ${topik})

        ### I. Kegiatan Pembelajaran
        **Pendahuluan (Mindful Check-in):** (Doa, Pemanasan, Apersepsi)
        **Inti (Eksplorasi & Praktik):** *Tuliskan langkah-langkah aktivitas nyata (JANGAN UMUM) tentang ${topik}, disesuaikan dengan Jenjang ${jenjang}.*
        **Penutup:** (Pendinginan, Refleksi, Doa)

        ### J. Asesmen Formatif dan Sumatif
        (Instrumen penilaian spesifik untuk praktik/menganalisis ${topik})

        ### K. Pemahaman Bermakna
        (Jelaskan kenapa siswa ${jenjang} perlu menguasai aktivitas ${topik})

        ### L. Materi Bahan Ajar
        (Jelaskan teori singkat dan teknik/cara melakukan aktivitas di atas.)

        ### M. Refleksi
        (Refleksi Siswa & Guru)

        ### N. LKPD (Lembar Kerja Peserta Didik)
        (Buatkan instruksi tugas praktik atau soal tentang aktivitas ${topik})

        ### O. Pengayaan dan Remedial
        (Tugas tambahan/pendampingan untuk materi ${topik})

        ### P. Glosarium
        (Istilah sulit di materi ini)

        ### Q. Daftar Pustaka
        (Sumber belajar)

        ---
        Buatlah modul yang operasional, detail, dan sangat fokus pada aktivitas nyata topik "${topik}".
        `;
    } 
    
    // === JIKA KURIKULUM MERDEKA / K13 ===
    else {
        let gaya = kurikulum === "K-13" ? "SAINTIFIK (5M)" : "KURIKULUM MERDEKA (Berdiferensiasi)";
        prompt = `
        Buatkan **MODUL AJAR LENGKAP** (${kurikulum}) tentang **${topik}**.
        Guru: ${userData.nama} | Sekolah: ${userData.sekolah}
        Jenjang: ${jenjang} | Kelas: ${kelas} | Mapel: ${mapel}
        Waktu: ${jp} | Metode: ${metode} | Pendekatan: ${gaya}

        INSTRUKSI: Pecah materi "${topik}" menjadi sub-materi/aktivitas konkret yang sesuai dengan Jenjang ${jenjang}.

        STRUKTUR OUTPUT:
        # MODUL AJAR: ${topik.toUpperCase()}
        ### A. INFORMASI UMUM
        ### C. KEGIATAN PEMBELAJARAN (Langkah-langkah aktivitas nyata tentang ${topik})
        ### E. LAMPIRAN (LKPD, Materi, Rubrik)
        `;
    }

    await panggilAI(prompt, "hasilOutput");
}

async function buatSoalAI() {
    const jenjang = document.getElementById('jenjang').value;
    const mapel = document.getElementById('mapel').value;
    const topik = document.getElementById('topik').value;
    const jmlPG = document.getElementById('jmlPG').value;
    const jmlIsian = document.getElementById('jmlIsian').value;
    const jmlEssay = document.getElementById('jmlEssay').value;

    if (!mapel || !topik) { alert("Lengkapi mapel & topik!"); return; }
    if (jmlPG==0 && jmlIsian==0 && jmlEssay==0) { alert("Isi jumlah soal!"); return; }
    lastType = "Soal";

    const prompt = `
    Buatkan **BANK SOAL** (${jenjang}) tentang materi **${topik}**.
    Mapel: ${mapel}
    
    Detail:
    - ${jmlPG} Soal Pilihan Ganda (Opsi A-D/E)
    - ${jmlIsian} Soal Isian Singkat
    - ${jmlEssay} Soal Essay/Uraian
    
    Wajib: Sertakan **KUNCI JAWABAN** di bagian akhir. Pisahkan KUNCI JAWABAN dengan garis tebal.
    `;

    await panggilAI(prompt, "hasilOutput");
}

// ==========================================
// 4. EXPORT WORD (DENGAN TANDA TANGAN & CLEANER)
// ==========================================

// 🟢 FUNGSI BARU: Membersihkan teks soal agar rapi di Word
function cleanSoalForWord(text) {
    // 1. Ganti baris kosong yang berlebihan menjadi satu baris
    let cleaned = text.replace(/(\n\s*\n){2,}/g, '\n\n'); 

    // 2. Pastikan setiap nomor soal di baris baru
    cleaned = cleaned.replace(/(\d+\.|\([a-z]\)|\n\n[a-z]\.|\s[a-z]\.)/g, '\n\n$1');

    // 3. Membersihkan Kunci Jawaban (memisahkan dengan rapi)
    cleaned = cleaned.replace(/KUNCI JAWABAN/g, '\n\n*** KUNCI JAWABAN ***\n');

    return cleaned;
}

function exportWord() {
    let isi = document.getElementById("hasilOutput").value;
    if (!isi || isi.includes("⏳")) { alert("Belum ada konten!"); return; }

    // Terapkan cleaning hanya jika ini adalah dokumen Soal
    if (lastType === 'Soal') {
        isi = cleanSoalForWord(isi);
    }
    
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    const tanggalSekarang = new Date().toLocaleDateString('id-ID', options);

    // Variabel Nama Pembuat Bapak
    const namaPembuat = userData.nama; 

    const signatureHTML = `
    <br><br><br>
    <table width="100%" style="border: none; margin-top: 50px;">
        <tr style="border: none;">
            <td width="50%" align="center" style="border: none;">
                Mengetahui,<br>
                Kepala Sekolah<br>
                <br><br><br><br><br>
                ( ........................................... )<br>
                NIP. ...........................
            </td>
            <td width="50%" align="center" style="border: none;">
                ........., ${tanggalSekarang}<br>
                Guru Mata Pelajaran<br>
                <br><br><br><br><br>
                <b><u>${namaPembuat}</u></b><br>
                NIP. ...........................
            </td>
        </tr>
    </table>
    `;

    let htmlContent = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head><meta charset='utf-8'><title>Dokumen Guru</title>
    <style>
        body { font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5; }
        h1 { font-size: 16pt; text-align: center; font-weight: bold; margin-bottom: 20px; }
        h2 { font-size: 14pt; color: #2E74B5; border-bottom: 1px solid #2E74B5; padding-bottom: 5px; margin-top: 20px; }
        strong { font-weight: bold; }
        /* KOP SURAT DENGAN INFORMASI PEMBUAT */
        .kopsurat { text-align: center; border-bottom: 3px double black; margin-bottom: 20px; padding-bottom: 10px; }
        table { border-collapse: collapse; width: 100%; }
        td { padding: 5px; vertical-align: top; }
        .soal-container {
            line-height: 1.5;
            margin-bottom: 15px;
        }
    </style>
    </head><body>
    
    <div class="kopsurat">
        <h2 style="margin:0; border:none; color:black;">${userData.sekolah}</h2>
        <p style="margin:0;">Dokumen Administrasi Guru | Dibuat oleh ${namaPembuat}</p>
    </div>
    <div class="soal-container">
    `;

    let formattedBody = isi
        .replace(/^# (.*$)/gim, '<h1>$1</h1>') 
        .replace(/^### (.*$)/gim, '<h2>$1</h2>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\n/g, '<br>');

    htmlContent += formattedBody + '</div>' + signatureHTML + "</body></html>"; 

    const blob = new Blob(['\ufeff', htmlContent], {
        type: 'application/msword'
    });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Dokumen_${lastType}_${new Date().getTime()}.doc`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// ==========================================
// 5. EXPORT PDF
// ==========================================
function exportPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    let isi = document.getElementById("hasilOutput").value;
    
    if(!isi || isi.includes("⏳")) return;

    // Terapkan cleaning untuk PDF juga agar rapi
    if (lastType === 'Soal') {
        isi = cleanSoalForWord(isi);
    }
    
    // Variabel Nama Pembuat Bapak
    const namaPembuat = userData.nama; 

    doc.setFont("times");
    doc.setFontSize(12);
    const pageWidth = 180;
    const pageHeight = 280;
    let y = 20;

    // Judul & Info Pembuat
    doc.setFontSize(14);
    doc.text("DOKUMEN ADMINISTRASI GURU", 105, 15, null, null, "center");
    
    doc.setFontSize(10);
    // Tambahkan info pembuat di bawah judul PDF
    doc.text(`Dibuat oleh: ${namaPembuat}`, 105, 22, null, null, "center"); 

    doc.setFontSize(11);
    const textLines = doc.splitTextToSize(isi, pageWidth);
    y = 30; // Mulai isi konten di y=30

    textLines.forEach(line => {
        if (y > pageHeight) {
            doc.addPage();
            y = 20; 
        }
        doc.text(line, 15, y);
        y += 6; 
    });

    doc.save("Dokumen_Guru.pdf");
}

// ==========================================
// 6. SIMPAN & TAMPILKAN LIST
// ==========================================
function simpanKeBank() {
    const isi = document.getElementById("hasilOutput").value;
    if (!isi || isi.includes("⏳")) { alert("Belum ada konten!"); return; }

    const data = {
        tipe: lastType,
        guru: userData.nama,
        mapel: document.getElementById('mapel').value,
        topik: document.getElementById('topik').value,
        isi: isi,
        tanggal: new Date().toLocaleDateString()
    };
    bankDataSekolah.push(data);
    localStorage.setItem("bankDataSekolah", JSON.stringify(bankDataSekolah));
    alert("✅ Tersimpan!");
    tampilkanList();
}

function tampilkanList() {
    const list = document.getElementById("bankList");
    if(!list) return;
    list.innerHTML = "";
    bankDataSekolah.slice().reverse().forEach(item => {
        const li = document.createElement("li");
        li.innerHTML = `<b>${item.mapel}</b> (${item.topik}) <br> <small>${item.tanggal}</small>`;
        list.appendChild(li);
    });
}

tampilkanList();