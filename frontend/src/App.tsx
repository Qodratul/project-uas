import React, { useState, useEffect } from 'react';
import { Calculator, AlertCircle, RefreshCw, History } from 'lucide-react';

const apiUrl = import.meta.env.VITE_API_URL;

interface PredictionHistory {
  luas_bangunan: number;
  luas_tanah: number;
  kamar_tidur: number;
  kamar_mandi: number;
  garasi: number;
  harga_estimasi: number;
  id: number;
  created_at?: string;
}

function App() {
  const [activeTab, setActiveTab] = useState<"home" | "history">("home");

  const [formData, setFormData] = useState({ LB: '', LT: '', KT: '', KM: '', GRS: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [latestPrediction, setLatestPrediction] = useState<number | null>(null);

  const [history, setHistory] = useState<PredictionHistory[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const formatRupiah = (number: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(number);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLatestPrediction(null);
    setIsLoading(true);

    const payload = {
      LB: Number(formData.LB),
      LT: Number(formData.LT),
      KT: Number(formData.KT),
      KM: Number(formData.KM),
      GRS: Number(formData.GRS)
    };

    try {
      const response = await fetch(`${apiUrl}/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error('Gagal menghubungi server. Pastikan backend aktif.');
      }

      const data = await response.json();
      setLatestPrediction(data.harga_estimasi || data.estimasi_harga);
      // Pindah ke state idle
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan');
    } finally {
      setIsLoading(false);
    }
  };

  // Ambil history dari Database
  const fetchHistory = async () => {
    setIsLoadingHistory(true);
    setError(null);
    try {
      const response = await fetch(`${apiUrl}/history`);
      if (!response.ok) throw new Error("Gagal mengambil riwayat dari server.");
      const data = await response.json();
      setHistory(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  useEffect(() => {
    if (activeTab === "history") {
      fetchHistory();
    }
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-[#f7f9fb] font-sans text-slate-800">
      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md shadow-sm fixed top-0 w-full z-10 px-8 h-20 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#006c49]">Sistem Estimasi Harga Rumah</h1>
        <div className="flex gap-6">
          <button onClick={() => setActiveTab("home")} className={`font-bold pb-1 ${activeTab === "home" ? "text-[#006c49] border-b-2 border-[#006c49]" : "text-slate-600 hover:text-[#006c49]"}`}>Beranda</button>
          <button onClick={() => setActiveTab("history")} className={`font-bold pb-1 ${activeTab === "history" ? "text-[#006c49] border-b-2 border-[#006c49]" : "text-slate-600 hover:text-[#006c49]"}`}>Estimasi</button>
        </div>
      </nav>

      <main className="pt-32 pb-20 px-6 w-full max-w-4xl mx-auto flex flex-col items-center">
        {activeTab === "home" && (
          <>
            {/* Header */}
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-4 leading-tight">
                Estimasi Harga Rumah <br/>Daerah Khusus Jakarta (DKJ)
              </h2>
              <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                Estimasi harga hunian Anda secara akurat menggunakan teknologi Machine Learning berbasis spesifikasi bangunan dan lahan.
              </p>
            </div>

            {/* Error Alert */}
            {error && (
              <div className="w-full bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center gap-3">
                <AlertCircle size={20} className="shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {/* Form Card */}
            <div className="w-full bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
              <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-[#f7f9fb] border border-slate-200 rounded-lg p-3">
                    <label className="text-xs font-semibold text-slate-500 mb-1 block">LB: Luas Bangunan (m²)</label>
                    <input required min="1" step="any" type="number" name="LB" value={formData.LB} onChange={handleInputChange} className="w-full bg-transparent border-none outline-none text-slate-800 placeholder-slate-400 font-medium" placeholder="Contoh: 120" />
                  </div>
                  <div className="bg-[#f7f9fb] border border-slate-200 rounded-lg p-3">
                    <label className="text-xs font-semibold text-slate-500 mb-1 block">LT: Luas Tanah (m²)</label>
                    <input required min="1" step="any" type="number" name="LT" value={formData.LT} onChange={handleInputChange} className="w-full bg-transparent border-none outline-none text-slate-800 placeholder-slate-400 font-medium" placeholder="Contoh: 150" />
                  </div>
                  <div className="bg-[#f7f9fb] border border-slate-200 rounded-lg p-3">
                    <label className="text-xs font-semibold text-slate-500 mb-1 block">KT: Jumlah Kamar Tidur</label>
                    <input required min="1" type="number" name="KT" value={formData.KT} onChange={handleInputChange} className="w-full bg-transparent border-none outline-none text-slate-800 placeholder-slate-400 font-medium" placeholder="Contoh: 3" />
                  </div>
                  <div className="bg-[#f7f9fb] border border-slate-200 rounded-lg p-3">
                    <label className="text-xs font-semibold text-slate-500 mb-1 block">KM: Jumlah Kamar Mandi</label>
                    <input required min="1" type="number" name="KM" value={formData.KM} onChange={handleInputChange} className="w-full bg-transparent border-none outline-none text-slate-800 placeholder-slate-400 font-medium" placeholder="Contoh: 2" />
                  </div>
                  <div className="md:col-span-2 bg-[#f7f9fb] border border-slate-200 rounded-lg p-3">
                    <label className="text-xs font-semibold text-slate-500 mb-1 block">GRS: Kapasitas Garasi (Mobil)</label>
                    <input required min="0" type="number" name="GRS" value={formData.GRS} onChange={handleInputChange} className="w-full bg-transparent border-none outline-none text-slate-800 placeholder-slate-400 font-medium" placeholder="Contoh: 1" />
                  </div>
                </div>

                <button disabled={isLoading} type="submit" className="w-full bg-[#006c49] hover:bg-[#005a3c] text-white font-semibold flex justify-center items-center gap-2 py-4 rounded-xl shadow-sm transition-colors disabled:opacity-70 disabled:cursor-not-allowed mt-2 cursor-pointer">
                  {isLoading ? <><RefreshCw className="animate-spin" size={20} /> Memproses...</> : <><Calculator size={20} /> Hitung Estimasi Harga</>}
                </button>
              </form>
            </div>

            {/* Hasil Prediksi Baru Saja Dihitung */}
            {latestPrediction !== null && (
              <div className="w-full mt-6 bg-gradient-to-br from-[#f0fdf4] to-white border border-[#006c49]/30 rounded-2xl shadow-md p-6 md:p-8">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                  <div>
                    <span className="inline-block px-3 py-1 bg-[#006c49] text-white text-[11px] font-bold tracking-wider uppercase rounded-full mb-3">Hasil Prediksi</span>
                    <h3 className="text-lg font-medium text-slate-600">Estimasi Nilai Properti Anda</h3>
                  </div>
                  <div className="text-center md:text-right">
                    <span className="text-4xl font-black text-[#006c49]">{formatRupiah(latestPrediction)}</span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* RIWAYAT ESTIMASI */}
        {activeTab === "history" && (
          <div className="w-full animate-in fade-in">
            <div className="flex items-center justify-between mb-8 border-b pb-4">
              <div className="flex items-center gap-3">
                <History className="text-[#006c49]" size={32} />
                <h2 className="text-3xl font-bold text-slate-800">Riwayat Estimasi</h2>
              </div>
              <button onClick={() => fetchHistory()} className="p-2 text-slate-400 hover:text-[#006c49] hover:bg-green-50 rounded-full transition-colors cursor-pointer">
                <RefreshCw size={20} className={isLoadingHistory ? "animate-spin" : ""} />
              </button>
            </div>

            {error && (
              <div className="w-full bg-red-50 border border-red-200 text-red-700 px-4 py-4 rounded-xl mb-6">
                <p>{error}</p>
              </div>
            )}

            {isLoadingHistory ? (
              <div className="flex justify-center items-center py-20">
                <RefreshCw className="animate-spin text-[#006c49]" size={40} />
              </div>
            ) : history.length === 0 ? (
              <div className="text-center py-20 bg-white border border-slate-200 rounded-2xl shadow-sm">
                <History className="mx-auto text-slate-300 mb-4" size={48} />
                <h3 className="text-lg font-medium text-slate-600">Belum ada riwayat</h3>
                <p className="text-slate-400 mt-1">Riwayat prediksi akan muncul di sini setelah Anda melakukan perhitungan.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {history.map((item) => (
                  <div key={item.id} className="bg-white border border-slate-200 shadow-sm p-5 md:p-6 rounded-2xl">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div className="grid grid-cols-3 md:flex md:gap-6 w-full text-slate-600 text-sm">
                        <div><span className="block font-semibold text-slate-400 text-xs mb-1">LB</span><span className="font-semibold text-base text-slate-800">{item.luas_bangunan} m²</span></div>
                        <div><span className="block font-semibold text-slate-400 text-xs mb-1">LT</span><span className="font-semibold text-base text-slate-800">{item.luas_tanah} m²</span></div>
                        <div><span className="block font-semibold text-slate-400 text-xs mb-1">KT</span><span className="font-semibold text-base text-slate-800">{item.kamar_tidur}</span></div>
                        <div><span className="block font-semibold text-slate-400 text-xs mb-1">KM</span><span className="font-semibold text-base text-slate-800">{item.kamar_mandi}</span></div>
                        <div><span className="block font-semibold text-slate-400 text-xs mb-1">Garasi</span><span className="font-semibold text-base text-slate-800">{item.garasi}</span></div>
                      </div>
                      <div className="w-full md:w-auto text-left md:text-right bg-[#f7f9fb] md:bg-transparent p-4 md:p-0 rounded-lg">
                        <span className="block text-xs font-semibold text-slate-500 mb-1">Estimasi Harga</span>
                        <span className="text-2xl font-black text-[#006c49]">{formatRupiah(item.harga_estimasi)}</span>
                      </div>
                    </div>
                    {item.created_at && (
                      <div className="mt-4 pt-3 border-t border-slate-100 text-right text-xs text-slate-400">
                        Diprediksi pada: {new Date(item.created_at).toLocaleString('id-ID')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-8 px-12 text-center text-sm font-bold text-slate-800 tracking-wide mt-auto">
        © 2026 Sistem Estimasi Harga Rumah.
      </footer>
    </div>
  );
}

export default App;
