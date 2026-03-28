import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Lock, ArrowRight, ArrowLeft } from 'lucide-react';

const Login = ({ onLoginSuccess, onBack }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) return;
    
    setIsLoading(true);
    // Simulate API call for login
    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess();
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col md:flex-row font-sans">
      {/* Informational Panel left */}
      <div className="hidden md:flex md:w-5/12 bg-forest flex-col justify-between p-12 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(#6aab7e 1px, transparent 1px), linear-gradient(90deg, #6aab7e 1px, transparent 1px)', backgroundSize: '60px 60px' }}></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-leaf/20 blur-[100px] rounded-full"></div>
        
        <div className="relative z-10 flex items-center gap-2 mb-12 cursor-pointer" onClick={onBack}>
           <img src="/ESGoBianco.png" alt="ESGo Logo" className="h-[80px] w-auto object-contain" />
        </div>
        
        <div className="relative z-10 mb-12">
          <h2 className="font-serif text-[clamp(28px,3vw,42px)] font-bold leading-tight mb-4 tracking-tight">
            Il tuo portale per la<br/>sostenibilità <em className="italic text-leaf not-italic font-normal">aziendale</em>
          </h2>
          <p className="text-white/60 text-sm leading-relaxed max-w-[320px]">
            Accedi all'Area Riservata per compilare il report VSME e la documentazione di interesse per le banche e gli istituti di credito.
          </p>
        </div>
        
        <div className="relative z-10 text-[10px] tracking-widest uppercase text-white/40">
          © 2026 ESGo srl
        </div>
      </div>

      {/* Login Form Right */}
      <div className="flex-1 flex flex-col justify-center px-8 md:px-24 bg-white relative">
        <button onClick={onBack} className="absolute top-8 left-8 md:hidden flex items-center gap-2 text-forest text-sm font-semibold">
           <ArrowLeft size={16} /> Torna indietro
        </button>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-[420px] w-full mx-auto"
        >
          <div className="mb-10 text-center md:text-left">
            <h1 className="font-serif text-3xl font-bold text-forest mb-2">Benvenuto</h1>
            <p className="text-sage text-sm">Inserisci le tue credenziali aziendali per accedere.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-forest uppercase tracking-widest mb-2">Email Aziendale</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-sage/60">
                  <User size={18} />
                </div>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nome@azienda.it"
                  className="w-full pl-11 pr-4 py-3.5 bg-[#f0f4f1] border border-mist rounded-xl text-sm text-forest focus:outline-none focus:border-leaf focus:bg-white transition-all shadow-sm"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-end mb-2">
                <label className="block text-xs font-semibold text-forest uppercase tracking-widest">Password</label>
                <a href="#" className="text-xs text-leaf hover:text-forest transition-colors font-semibold">Password dimenticata?</a>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-sage/60">
                  <Lock size={18} />
                </div>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3.5 bg-[#f0f4f1] border border-mist rounded-xl text-sm text-forest focus:outline-none focus:border-leaf focus:bg-white transition-all shadow-sm"
                  required
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={isLoading || !email || !password}
              className="w-full bg-gradient-to-r from-forest to-moss text-white py-4 rounded-xl text-[15px] font-bold mt-6 flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-forest/20 transition-all disabled:opacity-70"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>Accedi all'Area Riservata <ArrowRight size={18} /></>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-sage/80">
            Non hai ancora un account? <a href="#" className="text-forest font-bold hover:underline">Registra la tua azienda</a>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
