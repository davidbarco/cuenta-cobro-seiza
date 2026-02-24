import { useState, useEffect } from 'react';
import { FileText, Send, Download, History, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { generatePdf } from './services/pdf.service';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface HistoryItem {
  id: string;
  date: string;
  invoiceNum: string;
  status: 'sent' | 'generated';
}

function App() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('cobro_history');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const saveToHistory = (item: HistoryItem) => {
    const updated = [item, ...history].slice(0, 10);
    setHistory(updated);
    localStorage.setItem('cobro_history', JSON.stringify(updated));
  };

  const handleGenerate = () => {
    setIsGenerating(true);
    
    setTimeout(() => {
      const { doc, filename } = generatePdf();
      doc.save(filename);
      
      const newItem: HistoryItem = {
        id: Math.random().toString(36).substr(2, 9),
        date: format(new Date(), 'dd/MM/yyyy HH:mm'),
        invoiceNum: format(new Date(), 'yyyyMM'),
        status: 'generated'
      };
      
      saveToHistory(newItem);
      setIsGenerating(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 1500);
  };

  const handleSendEmail = () => {
    const now = new Date();
    const monthYear = format(now, "MMMM yyyy", { locale: es });
    const capitalizedMonthYear = monthYear.charAt(0).toUpperCase() + monthYear.slice(1);
    
    const subject = encodeURIComponent(`Cuenta de Cobro - ${capitalizedMonthYear} - Carlos David Barco Hurtado`);
    const body = encodeURIComponent(
      `Hola buenos días, cordial saludo;\n\n` +
      `Adjunto envío la cuenta de cobro ${capitalizedMonthYear}.\n` +
      `Muchas gracias.\n\n\n` +
      `Cordialmente,\n\n` +
      `Carlos David Barco Hurtado.\n` +
      `Desarrollador Full Stack.`
    );
    window.location.href = `mailto:administracion@seiza-ti.cl?subject=${subject}&body=${body}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header */}
      <nav className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-brand-600 p-2 rounded-lg">
              <FileText className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">Cobro<span className="text-brand-600">Auto</span></h1>
          </div>
          <div className="text-sm text-slate-500 font-medium">
            David Barco | <span className="text-slate-400">barco.david@seiza-ti.cl</span>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Action Area */}
          <div className="lg:col-span-2 space-y-6">
            <section className="bg-linear-to-br from-brand-600 to-indigo-700 rounded-3xl p-8 text-white shadow-xl shadow-brand-200">
              <h2 className="text-3xl font-bold mb-2">Generar cobro mensual</h2>
              <p className="text-brand-100 mb-8 max-w-md">Pulsa el botón para generar el PDF automáticamente con la fecha de hoy y prepararlo para envío.</p>
              
              <div className="flex flex-wrap gap-4">
                <button 
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="bg-white text-brand-700 px-8 py-4 rounded-2xl font-bold flex items-center gap-3 hover:bg-brand-50 transition-all active:scale-95 disabled:opacity-50"
                >
                  {isGenerating ? (
                    <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                    >
                      <Download className="w-5 h-5" />
                    </motion.div>
                  ) : (
                    <Download className="w-5 h-5" />
                  )}
                  {isGenerating ? 'Generando...' : 'Generar PDF'}
                </button>

                <button 
                  onClick={handleSendEmail}
                  className="bg-brand-500/20 border border-white/30 backdrop-blur-sm text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-3 hover:bg-white/10 transition-all"
                >
                  <Send className="w-5 h-5" />
                  Enviar Correo
                </button>
              </div>
            </section>

            <AnimatePresence>
              {showSuccess && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-4 rounded-2xl flex items-center gap-3"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="font-medium">¡PDF generado y descargado con éxito!</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Quick Preview Mockups */}
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <AlertCircle className="text-brand-600 w-5 h-5" />
                Resumen del documento
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">Beneficiario</span>
                  <span className="font-semibold text-slate-800">Carlos David Barco Hurtado</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">Cliente</span>
                  <span className="font-semibold text-slate-800">Seiza SpA</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500">Monto total</span>
                  <span className="font-bold text-brand-600">2.300 US$</span>
                </div>
              </div>
            </div>
          </div>

          {/* History Sidebar */}
          <div className="space-y-6">
            <section className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm h-full">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <History className="text-slate-400 w-5 h-5" />
                Historial reciente
              </h3>
              
              {history.length === 0 ? (
                <div className="text-center py-12 px-4">
                  <div className="bg-slate-50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                    <History className="text-slate-300 w-6 h-6" />
                  </div>
                  <p className="text-slate-400 text-sm">No hay cobros generados todavía.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {history.map((item) => (
                    <motion.div 
                      key={item.id}
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-brand-200 transition-colors"
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{item.invoiceNum}</span>
                        <div className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Generado</div>
                      </div>
                      <div className="text-sm font-semibold text-slate-700">{item.date}</div>
                    </motion.div>
                  ))}
                </div>
              )}
            </section>
          </div>

        </div>
      </main>
      
      <footer className="max-w-5xl mx-auto px-6 py-12 text-center text-slate-400 text-sm">
        &copy; 2026 CobroAuto - Seiza TI Development
      </footer>
    </div>
  );
}

export default App;
