const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
} = require("baileys");
const QRCode = require("qrcode");
const express = require("express");
const cors = require("cors");
const { getSekolahData } = require("./no-kepsek.js");

const app = express();
const port = 3002;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

let sock = null;

async function connectToWhatsApp() {
  const { state, saveCreds } = await useMultiFileAuthState("auth");

  sock = makeWASocket({
    auth: state,
    printQRInTerminal: true,
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      console.log(await QRCode.toString(qr, { type: "terminal" }));
    }

    if (connection === "close") {
      if (
        lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut
      ) {
        connectToWhatsApp();
      }
    }
    if (connection === "open") {
      console.log("owo-bot-wa Ready!");
    }
  });

  return sock;
}

app.get("/", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Form Pengiriman Pesan Sekolah</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
        }
        .container {
          background: white;
          border-radius: 15px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.2);
          padding: 40px;
          max-width: 600px;
          width: 100%;
        }
        h1 {
          color: #333;
          margin-bottom: 10px;
          text-align: center;
        }
        .subtitle {
          color: #666;
          text-align: center;
          margin-bottom: 30px;
          font-size: 14px;
        }
        .form-group {
          margin-bottom: 20px;
        }
        label {
          display: block;
          margin-bottom: 8px;
          color: #444;
          font-weight: 600;
        }
        input, textarea {
          width: 100%;
          padding: 12px;
          border: 2px solid #e1e1e1;
          border-radius: 8px;
          font-size: 14px;
          transition: border-color 0.3s;
        }
        input:focus, textarea:focus {
          outline: none;
          border-color: #667eea;
        }
        textarea {
          resize: vertical;
          min-height: 100px;
        }
        button {
          width: 100%;
          padding: 14px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s;
        }
        button:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 20px rgba(102, 126, 234, 0.4);
        }
        button:active {
          transform: translateY(0);
        }
        #result {
          margin-top: 20px;
          padding: 15px;
          border-radius: 8px;
          display: none;
        }
        .success {
          background-color: #d4edda;
          border: 1px solid #c3e6cb;
          color: #155724;
        }
        .error {
          background-color: #f8d7da;
          border: 1px solid #f5c6cb;
          color: #721c24;
        }
        .message-box {
          background-color: #e7f3ff;
          border: 1px solid #b3d9ff;
          color: #004085;
          margin-top: 15px;
          padding: 15px;
          border-radius: 8px;
          white-space: pre-wrap;
          word-wrap: break-word;
        }
        .info-item {
          margin: 8px 0;
          font-size: 14px;
        }
        .info-label {
          font-weight: 600;
          color: #0056b3;
        }
        #editableMessage {
          width: 100%;
          min-height: 150px;
          padding: 12px;
          border: 2px solid #b3d9ff;
          border-radius: 8px;
          font-size: 14px;
          font-family: inherit;
          resize: vertical;
          margin-top: 10px;
        }
        #editableMessage:focus {
          outline: none;
          border-color: #667eea;
        }
        .hidden {
          display: none !important;
        }
        .info-box {
          background-color: #e7f3ff;
          border: 1px solid #b3d9ff;
          padding: 15px;
          border-radius: 8px;
          margin-bottom: 20px;
        }
        .fetch-status {
          font-size: 12px;
          margin-top: 5px;
          min-height: 18px;
        }
        .fetch-error {
          color: #dc3545;
        }
        .fetch-success {
          color: #28a745;
        }
        .fetch-loading {
          color: #667eea;
        }
        .modal {
          display: none;
          position: fixed;
          z-index: 1000;
          left: 0;
          top: 0;
          width: 100%;
          height: 100%;
          background-color: rgba(0, 0, 0, 0.5);
          justify-content: center;
          align-items: center;
        }
        .modal.active {
          display: flex;
        }
        .modal-content {
          background: white;
          padding: 40px;
          border-radius: 15px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.3);
          max-width: 400px;
          width: 90%;
        }
        .modal-content h2 {
          color: #333;
          margin-bottom: 10px;
          text-align: center;
        }
        .modal-content p {
          color: #666;
          text-align: center;
          margin-bottom: 25px;
          font-size: 14px;
        }
        .user-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 15px;
          background: #f8f9fa;
          border-radius: 8px;
          margin-bottom: 20px;
        }
        .user-info span {
          font-weight: 600;
          color: #333;
        }
        .reset-btn {
          padding: 6px 12px;
          background: #dc3545;
          color: white;
          border: none;
          border-radius: 6px;
          font-size: 12px;
          cursor: pointer;
          transition: background 0.3s;
        }
        .reset-btn:hover {
          background: #c82333;
        }
      </style>
    </head>
    <body>
      <!-- Modal Input Nama -->
      <div id="nameModal" class="modal">
        <div class="modal-content">
          <h2>Selamat Datang!</h2>
          <p>Silakan masukkan nama Anda untuk melanjutkan</p>
          <div class="form-group">
            <label for="userName">Nama Lengkap</label>
            <input type="text" id="userName" placeholder="Masukkan nama Anda">
          </div>
          <button id="saveNameBtn" type="button">Simpan</button>
        </div>
      </div>

      <div class="container">
        <h1>📱 Form Pengiriman Pesan</h1>
        <p class="subtitle">Sistem Verifikasi Digitalisasi Pembelajaran</p>
        
        <div class="user-info">
          <span>Verifikator: <span id="displayName"></span></span>
          <button class="reset-btn" id="resetNameBtn">Ganti Nama</button>
        </div>
        
        <div class="form-group">
          <label for="npsn">NPSN Sekolah</label>
          <input type="text" id="npsn" name="npsn" maxlength="8" placeholder="Contoh: 10107828">
          <div id="fetchStatus" class="fetch-status"></div>
        </div>

        <div id="schoolInfo" class="info-box hidden"></div>
        
        <div id="alasanSection" class="hidden">
          <div class="form-group">
            <label for="alasan">Alasan</label>
            <textarea id="alasan" name="alasan" placeholder="Contoh: Kendala jaringan / mati lampu"></textarea>
          </div>

          <div class="form-group">
            <label for="editableMessage">Pesan yang akan dikirim (dapat diedit):</label>
            <textarea id="editableMessage"></textarea>
          </div>

          <button id="sendBtn" type="button">Kirim Pesan</button>
        </div>
        
        <div id="result"></div>
      </div>
      
      <script>
        let schoolData = null;
        let userName = localStorage.getItem('userName') || '';

        
        const nameModal = document.getElementById('nameModal');
        const userNameInput = document.getElementById('userName');
        const saveNameBtn = document.getElementById('saveNameBtn');
        const displayName = document.getElementById('displayName');
        const resetNameBtn = document.getElementById('resetNameBtn');
        const npsnInput = document.getElementById('npsn');

        
        if (!userName) {
          nameModal.classList.add('active');
        } else {
          displayName.textContent = userName;
        }

        
        saveNameBtn.addEventListener('click', () => {
          const name = userNameInput.value.trim();
          if (name) {
            userName = name;
            localStorage.setItem('userName', name);
            displayName.textContent = name;
            nameModal.classList.remove('active');
          } else {
            alert('Nama tidak boleh kosong');
          }
        });

        
        userNameInput.addEventListener('keypress', (e) => {
          if (e.key === 'Enter') {
            saveNameBtn.click();
          }
        });

        
        resetNameBtn.addEventListener('click', () => {
          localStorage.removeItem('userName');
          userName = '';
          userNameInput.value = '';
          nameModal.classList.add('active');
        });
        const fetchStatus = document.getElementById('fetchStatus');
        const schoolInfo = document.getElementById('schoolInfo');
        const alasanSection = document.getElementById('alasanSection');
        const alasanInput = document.getElementById('alasan');
        const editableMessage = document.getElementById('editableMessage');
        const sendBtn = document.getElementById('sendBtn');
        const resultDiv = document.getElementById('result');

        
        npsnInput.addEventListener('input', async (e) => {
          const npsn = e.target.value;
          
          if (npsn.length === 8) {
            fetchStatus.className = 'fetch-status fetch-loading';
            fetchStatus.textContent = 'Mengambil data...';
            schoolInfo.classList.add('hidden');
            alasanSection.classList.add('hidden');
            
            try {
              const response = await fetch('/fetch-school', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ npsn })
              });
              
              const data = await response.json();
              
              if (response.ok) {
                schoolData = data;
                fetchStatus.className = 'fetch-status fetch-success';
                fetchStatus.textContent = 'Data berhasil ditemukan';
                
                schoolInfo.innerHTML = 
                  '<div class="info-item"><span class="info-label">Nama Sekolah:</span> ' + data.namaSekolah + '</div>' +
                  '<div class="info-item"><span class="info-label">Kepala Sekolah:</span> ' + data.namaKepsek + '</div>' +
                  '<div class="info-item"><span class="info-label">No HP:</span> ' + data.noHpKepsek + '</div>';
                schoolInfo.classList.remove('hidden');
                alasanSection.classList.remove('hidden');
                
                
                updateMessage();
              } else {
                schoolData = null;
                fetchStatus.className = 'fetch-status fetch-error';
                fetchStatus.textContent = data.error || 'Gagal mengambil data';
                schoolInfo.classList.add('hidden');
                alasanSection.classList.add('hidden');
              }
            } catch (error) {
              schoolData = null;
              fetchStatus.className = 'fetch-status fetch-error';
              fetchStatus.textContent = 'Error: ' + error.message;
              schoolInfo.classList.add('hidden');
              alasanSection.classList.add('hidden');
            }
          } else {
            fetchStatus.textContent = '';
            schoolInfo.classList.add('hidden');
            alasanSection.classList.add('hidden');
            schoolData = null;
          }
        });

        
        alasanInput.addEventListener('input', updateMessage);

        function updateMessage() {
          if (!schoolData) return;
          
          const alasan = alasanInput.value;
          const hour = new Date().getHours();
          const greeting = hour < 12 ? 'Selamat Pagi' : 'Selamat Siang';
          
          const message = greeting + ' Ibu/Bapak ' + schoolData.namaKepsek + 
            ' dari ' + schoolData.namaSekolah + ' (' + schoolData.npsn + 
            '). Perkenalkan saya ' + userName + 
            ' sebagai tim verifikator BAPP Pengadaan Digitalisasi Pembelajaran di Kementerian Direktorat Sekolah Dasar. Ingin mengkonfirmasi apakah benar sekolah Bapak/Ibu ' + 
            alasan + '. Terimakasih';
          
          editableMessage.value = message;
        }

        
        sendBtn.addEventListener('click', async () => {
          if (!schoolData) {
            alert('Data sekolah belum tersedia');
            return;
          }
          
          const message = editableMessage.value;
          if (!message.trim()) {
            alert('Pesan tidak boleh kosong');
            return;
          }

          resultDiv.style.display = 'block';
          resultDiv.className = '';
          resultDiv.textContent = 'Mengirim pesan...';
          sendBtn.disabled = true;

          try {
            const response = await fetch('/send-wa', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                npsn: schoolData.npsn,
                phone: schoolData.noHpKepsek,
                message: message
              })
            });

            const data = await response.json();

            if (response.ok) {
              resultDiv.className = 'success';
              resultDiv.textContent = data.message || 'Pesan berhasil dikirim!';
              
              
              if (data.logged) {
                const logs = JSON.parse(localStorage.getItem('waLogs') || '[]');
                logs.push({
                  npsn: schoolData.npsn,
                  message: message,
                  timestamp: new Date().toISOString()
                });
                localStorage.setItem('waLogs', JSON.stringify(logs));
              }
            } else {
              resultDiv.className = 'error';
              resultDiv.textContent = data.error || 'Gagal mengirim pesan';
            }
          } catch (error) {
            resultDiv.className = 'error';
            resultDiv.textContent = 'Error: ' + error.message;
          } finally {
            sendBtn.disabled = false;
          }
        });
      </script>
    </body>
    </html>
  `);
});

app.post("/fetch-school", async (req, res) => {
  try {
    const { npsn } = req.body;

    if (!npsn) {
      return res.status(400).json({ error: "NPSN harus diisi" });
    }

    const result = await getSekolahData(npsn);

    if (!result.namaKepsek) {
      return res
        .status(404)
        .json({ error: "Data Kepala Sekolah tidak ditemukan" });
    }

    if (!result.noHpKepsek) {
      return res
        .status(404)
        .json({ error: "Nomor HP Kepala Sekolah tidak ditemukan" });
    }

    res.json({
      npsn: result.npsn,
      namaSekolah: result.namaSekolah,
      namaKepsek: result.namaKepsek,
      noHpKepsek: result.noHpKepsek,
    });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "Terjadi kesalahan: " + error.message });
  }
});

app.post("/send-wa", async (req, res) => {
  try {
    const { npsn, phone, message } = req.body;

    if (!phone || !message) {
      return res.status(400).json({ error: "Nomor HP dan pesan harus diisi" });
    }

    // Format nomor HP: ubah 0 di awal menjadi 62
    let formattedPhone = phone.trim();
    if (formattedPhone.startsWith("0")) {
      formattedPhone = "62" + formattedPhone.substring(1);
    }

    console.log("\n=== PESAN YANG AKAN DIKIRIM ===");
    console.log("NPSN:", npsn);
    console.log("Nomor:", formattedPhone);
    console.log("Pesan:", message);
    console.log("================================\n");

    if (!sock) {
      return res.status(503).json({ error: "WhatsApp belum terhubung" });
    }
    await sock.sendMessage(formattedPhone + "@s.whatsapp.net", {
      text: message,
    });

    res.json({
      message: "Pesan berhasil dikirim!",
      logged: true,
    });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "Terjadi kesalahan: " + error.message });
  }
});

app.get("/log", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Log Pesan WhatsApp</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          padding: 20px;
        }
        .container {
          max-width: 1200px;
          margin: 0 auto;
          background: white;
          border-radius: 15px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.2);
          padding: 40px;
        }
        h1 {
          color: #333;
          margin-bottom: 10px;
          text-align: center;
        }
        .subtitle {
          color: #666;
          text-align: center;
          margin-bottom: 30px;
          font-size: 14px;
        }
        .actions {
          display: flex;
          justify-content: space-between;
          margin-bottom: 30px;
          gap: 10px;
        }
        .btn {
          padding: 10px 20px;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
        }
        .btn-primary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }
        .btn-danger {
          background: #dc3545;
          color: white;
        }
        .btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        }
        .log-count {
          text-align: center;
          color: #666;
          margin-bottom: 20px;
          font-size: 14px;
        }
        .log-item {
          background: #f8f9fa;
          border: 1px solid #e1e1e1;
          border-radius: 8px;
          padding: 20px;
          margin-bottom: 15px;
          transition: all 0.3s;
        }
        .log-item:hover {
          box-shadow: 0 3px 10px rgba(0,0,0,0.1);
        }
        .log-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
          padding-bottom: 10px;
          border-bottom: 1px solid #dee2e6;
        }
        .log-npsn {
          font-weight: 600;
          color: #667eea;
          font-size: 16px;
        }
        .log-time {
          font-size: 12px;
          color: #999;
        }
        .log-message {
          color: #333;
          line-height: 1.6;
          white-space: pre-wrap;
          word-wrap: break-word;
        }
        .empty-state {
          text-align: center;
          padding: 60px 20px;
          color: #999;
        }
        .empty-state-icon {
          font-size: 48px;
          margin-bottom: 20px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>📋 Log Pesan WhatsApp</h1>
        <p class="subtitle">Riwayat pesan yang telah dikirim</p>
        
        <div class="actions">
          <button class="btn btn-primary" onclick="location.href='/'">← Kembali</button>
          <button class="btn btn-danger" onclick="clearLogs()">Hapus Semua Log</button>
        </div>
        
        <div class="log-count" id="logCount"></div>
        <div id="logContainer"></div>
      </div>
      
      <script>
        function loadLogs() {
          const logs = JSON.parse(localStorage.getItem('waLogs') || '[]');
          const container = document.getElementById('logContainer');
          const countEl = document.getElementById('logCount');
          
          countEl.textContent = 'Total: ' + logs.length + ' pesan';
          
          if (logs.length === 0) {
            container.innerHTML = '<div class="empty-state">' +
              '<div class="empty-state-icon">📦</div>' +
              '<p>Belum ada log pesan</p>' +
              '</div>';
            return;
          }
          
          
          const reversedLogs = [...logs].reverse();
          
          container.innerHTML = reversedLogs.map((log, index) => {
            const date = new Date(log.timestamp);
            const formattedDate = date.toLocaleString('id-ID', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            });
            
            return '<div class="log-item">' +
              '<div class="log-header">' +
              '<span class="log-npsn">NPSN: ' + log.npsn + '</span>' +
              '<span class="log-time">' + formattedDate + '</span>' +
              '</div>' +
              '<div class="log-message">' + log.message + '</div>' +
              '</div>';
          }).join('');
        }
        
        function clearLogs() {
          if (confirm('Apakah Anda yakin ingin menghapus semua log?')) {
            localStorage.removeItem('waLogs');
            loadLogs();
          }
        }
        
        loadLogs();
      </script>
    </body>
    </html>
  `);
});

app.listen(port, () => {
  console.log(`Server berjalan di http://localhost:${port}`);
});

connectToWhatsApp();
