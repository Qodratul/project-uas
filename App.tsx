import React, { useState } from 'react';
import { Calculator, AlertCircle, RefreshCw, Home, History } from 'lucide-react';

interface PredictionHistory {
  LB: number;
  LT: number;
  KT: number;
  KM: number;
  GRS: number;
  estimasi_harga: number;
  id: number;
}

function App() {
  const [formData, setFormData] = useState({ LB: '', LT: '', KT: '', KM: '', GRS: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<PredictionHistory[]>([]);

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
    setIsLoading(true);

    const payload = {
      LB: Number(formData.LB),
      LT: Number(formData.LT),
      KT: Number(formData.KT),
      KM: Number(formData.KM),
      GRS: Number(formData.GRS)
    };

    try {
      const response = await fetch('http://localhost:8000/predict', {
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
      const newHistoryItem: PredictionHistory = {
        ...payload,
        estimasi_harga: data.harga_estimasi || data.estimasi_harga,
        id: Date.now()
      };

      setHistory([newHistoryItem, ...history]);
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f9fb] font-sans text-slate-800">
      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md shadow-sm fixed top-0 w-full z-10 px-8 h-20 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#006c49]">Sistem Estimasi Harga Rumah</h1>
        <div className="flex gap-6">
          <a href="#" className="text-[#006c49] font-bold border-b-2 border-[#006c49] pb-1 tracking-wide">Beranda</a>
          <a href="#history" className="text-slate-600 font-medium tracking-wide hover:text-[#006c49]">Estimasi</a>
        </div>
      </nav>

      <main className="pt-32 pb-20 px-6 w-full max-w-4xl mx-auto flex flex-col items-center">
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
          <div className="w-full max-w-2xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center gap-3">
            <AlertCircle size={20} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Form Card */}
        <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#f7f9fb] border border-slate-200 rounded-lg p-3">
                <label className="text-xs font-semibold text-slate-500 mb-1 block">LB: Luas Bangunan (m²)</label>
                <input required min="1" type="number" name="LB" value={formData.LB} onChange={handleInputChange} className="w-full bg-transparent border-none outline-none text-slate-800 placeholder-slate-400 font-medium" placeholder="Contoh: 120" />
              </div>
              <div className="bg-[#f7f9fb] border border-slate-200 rounded-lg p-3">
                <label className="text-xs font-semibold text-slate-500 mb-1 block">LT: Luas Tanah (m²)</label>
                <input required min="1" type="number" name="LT" value={formData.LT} onChange={handleInputChange} className="w-full bg-transparent border-none outline-none text-slate-800 placeholder-slate-400 font-medium" placeholder="Contoh: 150" />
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

        {/* Result & History Section */}
        {history.length > 0 && (
          <div id="history" className="w-full max-w-2xl mt-16 space-y-6">
            <div className="flex items-center gap-2 mb-2 border-b pb-4">
              <History className="text-[#006c49]" size={28} />
              <h3 className="text-2xl font-bold text-slate-800">Riwayat Estimasi</h3>
            </div>
            {history.map((item, index) => (
              <div key={item.id} className={`p-6 rounded-2xl border transition-all ${index === 0 ? 'bg-gradient-to-br from-[#f0fdf4] to-white border-[#006c49]/30 shadow-md transform scale-[1.02]' : 'bg-white border-slate-200 shadow-sm'}`}>
                {index === 0 && <span className="inline-block px-3 py-1 bg-[#006c49] text-white text-[11px] font-bold tracking-wider uppercase rounded-full mb-4">Estimasi Terbaru</span>}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  <div className="grid grid-cols-2 md:flex md:gap-6 w-full text-slate-600 text-sm">
                    <div><span className="block font-semibold text-slate-400 text-xs mb-1">LB</span><span className="font-semibold text-base text-slate-800">{item.LB} m²</span></div>
                    <div><span className="block font-semibold text-slate-400 text-xs mb-1">LT</span><span className="font-semibold text-base text-slate-800">{item.LT} m²</span></div>
                    <div><span className="block font-semibold text-slate-400 text-xs mb-1">KT</span><span className="font-semibold text-base text-slate-800">{item.KT}</span></div>
                    <div><span className="block font-semibold text-slate-400 text-xs mb-1">KM</span><span className="font-semibold text-base text-slate-800">{item.KM}</span></div>
                    <div className="col-span-2 md:col-auto"><span className="block font-semibold text-slate-400 text-xs mb-1">Garasi</span><span className="font-semibold text-base text-slate-800">{item.GRS}</span></div>
                  </div>
                  <div className="w-full md:w-auto text-left md:text-right bg-[#f7f9fb] md:bg-transparent p-4 md:p-0 rounded-lg">
                    <span className="block text-xs font-semibold text-slate-500 mb-1">Total Estimasi Harga</span>
                    <span className="text-2xl font-black text-[#006c49]">{formatRupiah(item.estimasi_harga)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-8 px-12 text-center text-sm font-bold text-slate-800 tracking-wide">
        © 2026 Sistem Estimasi Harga Rumah.
      </footer>
    </div>
  );
}

export default App;
