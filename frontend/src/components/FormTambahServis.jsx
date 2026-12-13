import { useState } from "react";
import { validasiFormServis } from "../utils/servisUtils";
import { parseServisAi } from "../services/api";

/**
 * Komponen 3: FormTambahServis (Controlled Component)
 * Mengelola input form secara terikat dengan state lokal, melakukan validasi,
 * lalu mengirimkan entitas baru ke parent component melalui props onTambahServis.
 * @param {{ onTambahServis: Function }} props
 */
export default function FormTambahServis({ onTambahServis }) {
  const [kendaraan, setKendaraan] = useState("");
  const [platNomor, setPlatNomor] = useState("");
  const [jenisMotor, setJenisMotor] = useState("Konvensional");
  const [bengkel, setBengkel] = useState("Bengkel Sentosa Motor");
  const [layanan, setLayanan] = useState("");
  const [biaya, setBiaya] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [errorPesan, setErrorPesan] = useState("");

  // State fitur AI (Week 13): hasil AI hanya mengisi form sebagai DRAF
  const [teksAi, setTeksAi] = useState("");
  const [loadingAi, setLoadingAi] = useState(false);
  const [errorAi, setErrorAi] = useState("");
  const [infoDrafAi, setInfoDrafAi] = useState(null);

  const LABEL_FIELD = {
    kendaraan: "Kendaraan", platNomor: "Plat Nomor", jenisMotor: "Jenis Motor",
    layanan: "Layanan", biaya: "Biaya", tanggal: "Tanggal", format: "Format balasan AI",
  };

  const handleIsiDenganAi = async () => {
    setErrorAi("");
    setInfoDrafAi(null);
    if (teksAi.trim().length < 10) {
      setErrorAi("Tulis keluhan minimal 10 karakter.");
      return;
    }
    setLoadingAi(true);
    try {
      const { draf, peringatan } = await parseServisAi(teksAi.trim());
      // Isi form HANYA untuk field yang lolos normalisasi (bukan null).
      if (draf.kendaraan) setKendaraan(draf.kendaraan);
      if (draf.platNomor) setPlatNomor(draf.platNomor);
      if (draf.jenisMotor) setJenisMotor(draf.jenisMotor);
      if (draf.bengkel) setBengkel(draf.bengkel);
      if (draf.layanan) setLayanan(draf.layanan);
      if (draf.biaya !== null) setBiaya(String(draf.biaya));
      if (draf.tanggal) setTanggal(draf.tanggal);
      setInfoDrafAi({ peringatan: Array.isArray(peringatan) ? peringatan : [] });
    } catch (err) {
      setErrorAi(err.message || "Gagal memproses teks dengan AI.");
    } finally {
      setLoadingAi(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const hasilValidasi = validasiFormServis({
      kendaraan,
      platNomor,
      jenisMotor,
      bengkel,
      layanan,
      biaya,
      tanggal,
    });

    if (!hasilValidasi.valid) {
      setErrorPesan(hasilValidasi.error);
      return;
    }

    const servisBaru = {
      id: `SRV-${Date.now().toString().slice(-4)}`,
      ...hasilValidasi.dataBersih,
      status: "Dijadwalkan"
    };

    onTambahServis(servisBaru);

    // Reset form state setelah submit sukses
    setKendaraan("");
    setPlatNomor("");
    setJenisMotor("Konvensional");
    setLayanan("");
    setBiaya("");
    setTanggal("");
    setErrorPesan("");
    setInfoDrafAi(null);
    setTeksAi("");
  };

  return (
    <section className="form-section">
      <div className="section-header">
        <h2 className="section-title">Tambah Jadwal Servis Baru</h2>
        <p className="section-desc">Masukkan informasi servis motor pelanggan untuk dimasukkan ke antrean sistem.</p>
      </div>

      <div className="ai-panel">
        <label htmlFor="input-teks-ai" className="form-label">
          Isi Otomatis dengan AI (opsional)
        </label>
        <textarea
          id="input-teks-ai"
          className="form-input ai-textarea"
          rows={3}
          maxLength={500}
          placeholder='Contoh: "Vario 125 plat B 1234 XYZ, rem bunyi dan oli rembes, mau servis Sabtu di Ahass Prima Motor"'
          value={teksAi}
          onChange={(e) => setTeksAi(e.target.value)}
        />
        <div className="ai-panel-footer">
          <small>{teksAi.length}/500</small>
          <button type="button" className="btn-secondary" onClick={handleIsiDenganAi} disabled={loadingAi}>
            {loadingAi ? "Memproses..." : "Isi Form dengan AI"}
          </button>
        </div>
        {errorAi && (
          <div className="alert-error" role="alert"><span>{errorAi}</span></div>
        )}
        {infoDrafAi && (
          <div className="ai-draf-info" role="status">
            <strong>Draf dari AI sudah dimasukkan ke form.</strong> Periksa dan perbaiki setiap field,
            lalu tekan <em>Tambahkan ke Jadwal</em> untuk menyimpan. Data belum tersimpan.
            {infoDrafAi.peringatan.length > 0 && (
              <div>
                Field yang perlu diisi manual:{" "}
                {infoDrafAi.peringatan.map((f) => LABEL_FIELD[f] || f).join(", ")}
              </div>
            )}
          </div>
        )}
      </div>

      {errorPesan && (
        <div className="alert-error" role="alert">
          <span>{errorPesan}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="form-grid">
        <div className="form-group">
          <label htmlFor="input-kendaraan" className="form-label">Nama Kendaraan / Model</label>
          <input
            id="input-kendaraan"
            type="text"
            className="form-input"
            placeholder="Contoh: Honda Vario 160, Alva One"
            value={kendaraan}
            onChange={(e) => setKendaraan(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="input-plat" className="form-label">Nomor Polisi / Plat</label>
          <input
            id="input-plat"
            type="text"
            className="form-input"
            placeholder="Contoh: D 1234 XYZ"
            value={platNomor}
            onChange={(e) => setPlatNomor(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="select-jenis" className="form-label">Jenis Motor</label>
          <select
            id="select-jenis"
            className="form-select"
            value={jenisMotor}
            onChange={(e) => setJenisMotor(e.target.value)}
          >
            <option value="Konvensional">Konvensional (Mesin Bensin)</option>
            <option value="Listrik">Listrik (Electric Vehicle / EV)</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="select-bengkel" className="form-label">Bengkel Mitra</label>
          <select
            id="select-bengkel"
            className="form-select"
            value={bengkel}
            onChange={(e) => setBengkel(e.target.value)}
          >
            <option value="Bengkel Sentosa Motor">Bengkel Sentosa Motor</option>
            <option value="Ahass Prima Motor">Ahass Prima Motor</option>
            <option value="EV Care Hub Bandung">EV Care Hub Bandung</option>
            <option value="Electra Service Point">Electra Service Point</option>
            <option value="Mitra Motor Jaya">Mitra Motor Jaya</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="input-layanan" className="form-label">Jenis Layanan Servis</label>
          <input
            id="input-layanan"
            type="text"
            className="form-input"
            placeholder="Contoh: Ganti Oli Mesin, Kalibrasi BMS"
            value={layanan}
            onChange={(e) => setLayanan(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="input-biaya" className="form-label">Estimasi Biaya (Rp)</label>
          <input
            id="input-biaya"
            type="number"
            min="0"
            step="5000"
            className="form-input"
            placeholder="Contoh: 100000"
            value={biaya}
            onChange={(e) => setBiaya(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="input-tanggal" className="form-label">Tanggal Booking Servis</label>
          <input
            id="input-tanggal"
            type="date"
            className="form-input"
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
          />
        </div>

        <div className="form-group form-actions">
          <button type="submit" className="btn-primary">
            Tambahkan ke Jadwal
          </button>
        </div>
      </form>
    </section>
  );
}
