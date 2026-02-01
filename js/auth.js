// Cek apakah halaman ini memiliki form login
const loginForm = document.getElementById('loginForm');

if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const nama = document.getElementById('nama').value.trim();
        const sekolah = document.getElementById('sekolah').value.trim();
        const role = document.getElementById('role').value;

        if (!nama || !sekolah) {
            alert("Harap lengkapi Nama dan Asal Sekolah!");
            return;
        }

        const user = {
            nama: nama,
            sekolah: sekolah,
            role: role,
            loggedAt: new Date().toISOString()
        };

        // Simpan ke LocalStorage
        localStorage.setItem('guru', JSON.stringify(user));

        // REDIRECT INSTAN
        if (role === "kepsek") {
            window.location.href = "kepsek.html";
        } else {
            window.location.href = "dashboard.html";
        }
    });
}

// Fungsi Logout Global
function logout() {
    if (confirm("Yakin ingin keluar aplikasi?")) {
        localStorage.removeItem('guru'); 
        // Redirect ke index.html (Halaman Login baru)
        window.location.href = "index.html";
    }
}