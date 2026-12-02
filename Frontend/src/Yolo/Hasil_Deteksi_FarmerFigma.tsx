import { useState } from 'react';
import { ArrowLeft, Bell, Camera, Check, CloudCheck, HeartPulse, List, MapPin, PawPrint, ScanLine, Send, Sparkles, Syringe, TriangleAlert } from 'lucide-react';
import type { ScreenType } from '../App.tsx';
import { CNN_SICK_THRESHOLD } from '../lib/aiApi';
import './Hasil_Deteksi_FarmerFigma.css';

interface Props { onBack?: () => void; onNavigate?: (screen: ScreenType) => void; }

export default function HasilDeteksiFarmerFigma({ onBack, onNavigate }: Props) {
  const [toast, setToast] = useState<string | null>(null);
  const [image] = useState(() => sessionStorage.getItem('mowtitis_captured_image'));
  const [selectedCow] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mowtitis_selected_cow') || '{}'); } catch { return {}; }
  });
  const [prediction] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('mowtitis_last_prediction') || '{}'); } catch { return {}; }
  });
  const isSick = Number(prediction.confidence_skor) < CNN_SICK_THRESHOLD;
  const cowNumber = selectedCow.id || selectedCow.number || '-';
  const cowName = selectedCow.name || '-';
  const status = isSick ? 'Mastitis / Sakit' : (prediction.status_prediksi || 'Sehat');
  const affectedQuarter = prediction.kuartir_terdampak || 'Tidak terdeteksi';
  const recommendation = prediction.rekomendasi_penanganan || (isSick
    ? 'Pisahkan susu terdampak dan konsultasikan ke dokter hewan.'
    : 'Lanjutkan sanitasi dan pemeriksaan rutin.');
  const detectedDetails = Array.isArray(prediction.detected_boxes)
    ? prediction.detected_boxes.map((box: { label?: string; status?: string; confidence?: number }) =>
      `${box.label || 'Bagian ambing'}: ${box.status || 'terdeteksi'}${typeof box.confidence === 'number' ? ` (${(box.confidence * 100).toFixed(1)}%)` : ''}`
    ).join('\n')
    : 'Detail bagian ambing tidak tersedia.';
  const waDetectionMessage = `Laporan Hasil Deteksi CNN MowTitis
Sapi #${cowNumber} (${cowName})
Status: ${status}
Tingkat keyakinan: ${Number(prediction.confidence_skor || 0).toFixed(1)}%
Probabilitas mastitis: ${Number(prediction.probabilitas_mastitis || 0).toFixed(1)}%
Bagian terdampak: ${affectedQuarter}
Detail deteksi:
${detectedDetails}
Rekomendasi: ${recommendation}`;
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(null), 2400); };
  const steps = [
    ['Pisahkan susu yang terinfeksi', 'Gunakan ember terpisah untuk susu dari bagian ambing ini. Jangan campur ke tangki pendingin utama.'],
    ['Celupkan puting setelah diperah', 'Celupkan puting terinfeksi ke antiseptik iodin 1% selama minimal 30 detik.'],
    ['Kompres hangat & salep radang ambing', 'Pijat lembut bagian ambing dengan kompres air hangat suam-suam kuku dan salep obat.'],
    ['Pisahkan ke kandang B-02', 'Pindahkan Mawar sore ini ke kandang terpisah untuk dipantau, sebelum pemerahan kedua.'],
  ];
  return <div className="farmer-result">
    <header className="result-header"><button className="result-icon-button" onClick={onBack} aria-label="Kembali"><ArrowLeft size={21} /></button><div className="result-brand"><img src="/mowtitis-icon.png" alt="MowTitis" /><span><b>MowTitis</b><small>Rembangan Dairy Farm</small></span></div><div className="result-header-actions"><button className="result-icon-button" onClick={() => notify('Belum ada notifikasi baru')} aria-label="Notifikasi"><Bell size={20} /><i /></button><img src="/mowtitis-icon.png" alt="Profil" /></div></header>
    <main className="result-content">
      <section className="result-card cow-selector"><div className="selector-label"><HeartPulse size={15} /> PERIKSA KESEHATAN AMBING</div><div className="cow-row"><span className="cow-number">{cowNumber}</span><div><strong>Sapi #{cowNumber} - {cowName}</strong><span className="health-dot" /></div><button onClick={() => onNavigate?.('pilih_sapi_deteksi_cnn')} aria-label="Ganti sapi"><ArrowLeft size={17} /></button></div></section>
      <section className="camera-card"><div className="camera-image" style={image ? { backgroundImage: `url(${image})` } : undefined}><div className="camera-status"><span /> KAMERA AKTIF</div><div className="camera-pills"><span>☀ Cukup baik</span><span>◉ Fokus siap</span></div><div className="reticle"><span className="reticle-box" /><div className="detection-box"><b><TriangleAlert size={12} /> {status}</b><small>{affectedQuarter}</small></div></div><div className="camera-guide"><ScanLine size={14} /> Arahkan kamera lurus ke ambing • 40–60 cm</div></div></section>
      <section className="result-card inference-card"><h2><CloudCheck size={19} /> Hasil Deteksi</h2><div className="diagnosis"><span><TriangleAlert size={17} /></span><strong>{status}</strong></div><div className="affected"><small>Bagian terdampak</small><strong><MapPin size={15} /> {affectedQuarter}</strong></div><div className="symptoms"><b>TINGKAT KEYAKINAN CNN</b><p>{Number(prediction.confidence_skor || 0).toFixed(1)}%</p><p>{isSick ? 'Di bawah 60%: dinyatakan sakit.' : '60% atau lebih: dinyatakan sehat.'}</p></div></section>
      <section className="result-card care-card"><h2><span><Syringe size={15} /></span> Langkah perawatan</h2><div className="care-steps">{steps.map(([title, body], index) => <div className="care-step" key={title}><b>{index + 1}</b><div><strong>{title}</strong><p>{body}</p></div></div>)}</div></section>
      <section className="result-actions"><button className="save-button" onClick={() => notify('Hasil deteksi disimpan')}><Check size={16} /> Simpan</button><div><a className="send-button" href={`https://wa.me/?text=${encodeURIComponent(waDetectionMessage)}`} target="_blank" rel="noreferrer"><Send size={16} /> Kirim ke mantri/dokter</a><button className="retake-button" onClick={onBack}><Camera size={16} /> Ambil Foto Ulang</button></div></section>
    </main>
    <nav className="result-nav"><button onClick={() => onNavigate?.('dashboard_kandang_mowtitis')}><PawPrint size={19} /><span>Beranda</span></button><button className="active"><ScanLine size={20} /><span>Deteksi</span></button><button onClick={() => onNavigate?.('prediksi')}><Sparkles size={19} /><span>Prediksi</span></button><button onClick={() => onNavigate?.('katalog')}><List size={19} /><span>Ternak</span></button></nav>
    {toast && <div className="result-toast">{toast}</div>}
  </div>;
}
