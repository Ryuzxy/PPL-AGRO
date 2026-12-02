import { useState } from 'react';
import { Bell, ClipboardPlus, Droplets, MapPin, PawPrint, ScanLine, WalletCards, TriangleAlert } from 'lucide-react';
import type { ScreenType } from '../App.tsx';
import { useCows, useCashflow, useMilkTelemetry } from '../hooks/useSupabaseData';
import { DesktopSidebar, MobileBottomNav, MobileDrawer } from '../components/Navigation';
import './Dashboard_FarmerFigma.css';

interface Props { onNavigate?: (screen: ScreenType) => void; displayName?: string; avatarUrl?: string; }


export default function DashboardFarmerFigma({ onNavigate, displayName = 'Peternak', avatarUrl }: Props) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const { cows, loading: cowsLoading } = useCows(); const { todayIncome, loading: cashflowLoading } = useCashflow(); const { totalToday, history: milkHistory, loading: milkLoading } = useMilkTelemetry();
  const dataLoading = cowsLoading || cashflowLoading || milkLoading;
  const milk = totalToday;
  const income = todayIncome;
  const needsCheck = cows.find((cow) => !cow.isHealthy);
  const healthyCount = cows.filter((cow) => cow.isHealthy).length;
  const checkCount = cows.filter((cow) => !cow.isHealthy).length;
  const lactatingCount = cows.filter((cow) => cow.status.toLowerCase().includes('laktasi')).length;
  const otherCount = Math.max(0, cows.length - healthyCount - checkCount);
  const chartData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(); date.setDate(date.getDate() - (6 - index));
    const key = date.toISOString().slice(0, 10);
    const recorded = milkHistory.filter((row) => row.tanggal?.slice(0, 10) === key).reduce((sum, row) => sum + row.jumlah_liter, 0);
    return { label: date.toLocaleDateString('id-ID', { weekday: 'short' }), value: recorded };
  });
  const chartMax = Math.max(...chartData.map((item) => item.value), 1);
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(null), 2400); };
  return <div className="farmer-shell">
    <DesktopSidebar currentScreen="dashboard_kandang_mowtitis" onNavigate={onNavigate} />
    <div className="farmer-dashboard">
    <header className="farmer-header"><div className="farmer-brand"><img src="/mowtitis-icon.png" alt="MowTitis" /><span><strong>MowTitis</strong><small>Rembangan Dairy Farm</small></span></div><div className="farmer-header-actions"><button className="farmer-icon-button" onClick={() => notify('Belum ada notifikasi baru')} aria-label="Notifikasi"><Bell size={20} /><i /></button><img className="farmer-header-logo" src={avatarUrl || '/mowtitis-icon.png'} alt={`Profil ${displayName}`} /></div></header>
    <main className="farmer-content">
      <section className="farmer-card greeting-card"><h1>Selamat pagi, {displayName} 👋</h1><p><MapPin size={14} /> Kandang Rembangan, Arjasa, Jember</p></section>
      <section className="farmer-card alert-card"><span className="alert-icon"><TriangleAlert size={18} /></span><div><b>SAPI PERLU DIPERIKSA</b><strong>{dataLoading ? <span className="skeleton skeleton-inline" /> : needsCheck ? `${needsCheck.name} • ${needsCheck.number}` : 'Semua sapi sehat'}</strong></div>{!dataLoading && needsCheck && <span className="priority-pill">Prioritas tinggi</span>}</section>
      <section className="farmer-card milk-card"><div className="card-heading"><span className="heading-icon mint"><Droplets size={17} /></span><h2>Susu hari ini</h2></div><div className="milk-value">{dataLoading ? <span className="skeleton skeleton-value" /> : <><strong>{milk.toFixed(1)}</strong><span>L / target 112 L</span></>}</div><div className="progress-track"><span style={{ width: `${Math.min(100, milk / 112 * 100)}%` }} /></div><div className="sales-row"><span><WalletCards size={15} /> Perkiraan penjualan</span><strong>{dataLoading ? <span className="skeleton skeleton-money" /> : `Rp${income.toLocaleString('id-ID')}`}<small>(Rp14.000/L)</small></strong></div></section>
      <section className="farmer-card herd-card"><div className="card-heading"><span className="heading-icon lavender"><PawPrint size={17} /></span><h2>Jumlah Sapi</h2><strong>{dataLoading ? <span className="skeleton skeleton-small" /> : `${cows.length} Ekor`}</strong></div><div className="herd-stats"><div><b>Sehat</b><strong>{dataLoading ? <span className="skeleton skeleton-count" /> : healthyCount}</strong></div><div><b>Perlu cek</b><strong>{dataLoading ? <span className="skeleton skeleton-count" /> : checkCount}</strong></div><div className="peach"><b>Laktasi</b><strong>{dataLoading ? <span className="skeleton skeleton-count" /> : lactatingCount}</strong></div><div><b>Lainnya</b><strong>{dataLoading ? <span className="skeleton skeleton-count" /> : otherCount}</strong></div></div></section>
      <section className="quick-section"><h2>AKSI CEPAT</h2><button className="scan-action" onClick={() => onNavigate?.('pilih_sapi_deteksi_cnn')}><ScanLine size={20} /> Pindai ambing</button><div className="secondary-actions"><button onClick={() => onNavigate?.('pemerahan')}><span className="action-icon mint"><Droplets size={18} /></span><b>Catat susu</b></button><button onClick={() => notify('Form sapi baru siap digunakan')}><span className="action-icon lavender"><ClipboardPlus size={18} /></span><b>Sapi Baru</b></button></div></section>
      <section className="farmer-card chart-card"><h2>Produksi 7 Hari</h2><div className="chart-area dynamic-chart">{dataLoading ? <span className="skeleton chart-skeleton" /> : chartData.map((item) => <span key={item.label} className="chart-bar" title={`${item.label}: ${item.value.toFixed(1)} L`} style={{ height: `${Math.max(3, item.value / chartMax * 100)}%` }} />)}</div><div className="chart-labels">{chartData.map((item, index) => <span key={`${item.label}-${index}`}>{item.label}</span>)}</div></section>
    </main>
    </div>
    <MobileBottomNav activeScreen="dashboard_kandang_mowtitis" onNavigate={onNavigate} />
    {toast && <div className="farmer-toast">{toast}</div>}
    <MobileDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} activeScreen="dashboard_kandang_mowtitis" onNavigate={onNavigate} />
  </div>;
}
