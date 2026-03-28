import React, { useState } from 'react';
import { Bot, FileSearch, ShieldCheck, Landmark, TrendingUp, BarChart3, Heart } from 'lucide-react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import WhyUseful from './components/WhyUseful';
import Dashboard from './components/Dashboard';
import Login from './components/Login';

const App = () => {
  const [currentView, setCurrentView] = useState('landing'); // 'landing', 'login', 'dashboard'

  // Navigazione e Login
  const navigateToLogin = () => {
    setCurrentView('login');
    window.scrollTo(0, 0);
  };

  const handleLoginSuccess = () => {
    setCurrentView('dashboard');
    window.scrollTo(0, 0);
  };

  const handleLogout = () => {
    setCurrentView('landing');
    window.scrollTo(0, 0);
  };

  if (currentView === 'dashboard') {
    return <Dashboard onLogout={handleLogout} />;
  }

  if (currentView === 'login') {
    return <Login onLoginSuccess={handleLoginSuccess} onBack={() => setCurrentView('landing')} />;
  }

  return (
    <div className="font-sans text-forest bg-cream min-h-screen">
      <Navbar onLogin={navigateToLogin} />
      
      <main>
        <Hero onStart={navigateToLogin} />
        
        {/* COSA FACCIAMO */}
        <section className="py-24 px-12 bg-cream text-center" id="cosa-facciamo">
           <div className="max-w-[800px] mx-auto">
             <div className="flex items-center gap-2 text-[11px] font-semibold tracking-widest uppercase text-sage mb-4 justify-center">
               <span className="w-[30px] h-0.5 bg-leaf"></span>
               La nostra soluzione
             </div>
             <h2 className="font-serif text-[clamp(32px,4vw,52px)] font-bold text-forest leading-[1.15] mb-5">
               Compilazione assistita del<br />Modulo VSME con l'IA
             </h2>
             <p className="text-[17px] font-light text-[#4a5e4f] leading-relaxed mb-16 max-w-[580px] mx-auto">
               VSME Compass guida le PMI attraverso ogni sezione del modulo di rendicontazione di sostenibilità, riducendo tempi e rischi di errore grazie all'intelligenza artificiale.
             </p>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-3 gap-7 mt-16 max-w-[1200px] mx-auto">
             {[
               { icon: <Bot size={28} className="text-leaf" />, title: 'Assistente IA Conversazionale', text: 'Un chatbot specializzato risponde alle tue domande in tempo reale, interpreta i dati.' },
               { icon: <FileSearch size={28} className="text-leaf" />, title: 'Analisi Documenti Automatica', text: 'Carica bilanci, fatture, contratti. La nostra IA estrae automaticamente i dati rilevanti.' },
               { icon: <ShieldCheck size={28} className="text-leaf" />, title: 'Validazione e Conformità', text: 'Ogni sezione viene verificata rispetto agli standard EFRAG e alle linee guida VSME.' }
             ].map((card, i) => (
               <div key={i} className="bg-white rounded-2xl p-10 border border-black/5 hover:-translate-y-2 hover:shadow-2xl transition-all relative overflow-hidden group text-left">
                 <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-leaf to-gold opacity-0 group-hover:opacity-100 transition-opacity"></div>
                 <div className="w-[52px] h-[52px] bg-gradient-to-br from-leaf/15 to-gold/10 rounded-xl flex items-center justify-center mb-6">
                   {card.icon}
                 </div>
                 <h3 className="font-serif text-[22px] font-bold text-forest mb-4">{card.title}</h3>
                 <p className="text-[15px] text-[#546059] leading-relaxed">{card.text}</p>
               </div>
             ))}
           </div>
        </section>

        <WhyUseful />

        {/* BANCHE */}
        <section className="py-24 px-12 bg-sand" id="banche">
          <div className="max-w-[1200px] mx-auto">
            <div className="flex items-center gap-2 text-[11px] font-semibold tracking-widest uppercase text-sage mb-4">
              <span className="w-[30px] h-0.5 bg-leaf"></span>
              Ecosistema bancario
            </div>
            <h2 className="font-serif text-[clamp(32px,4vw,52px)] font-bold text-forest leading-[1.15] mb-5">
              Il Rating ESG come leva finanziaria
            </h2>
            <p className="text-[17px] font-light text-[#4a5e4f] leading-relaxed mb-16 max-w-[580px]">
              Secondo la <strong>Direttiva Omnibus</strong>, la rendicontazione ESG è diventata un fattore determinante per il merito creditizio delle PMI.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
              {[
                { icon: <Landmark size={24} className="text-leaf" />, title: 'Merito Creditizio Certificato', text: 'Il report VSME fornisce alle banche i dati necessari per applicare i criteri di sostenibilità richiesti dalla Direttiva Omnibus.' },
                { icon: <Heart size={24} className="text-leaf" />, title: 'Accesso a Finanziamenti Agevolati', text: 'Migliora il rating per sbloccare mutui green, incentivi per la transizione e linee di credito a tassi di favore.' },
                { icon: <BarChart3 size={24} className="text-leaf" />, title: 'Data Transmission Standard', text: 'Trasmetti il profilo ESG in formato digitale pronto per le istruttorie bancarie, riducendo i tempi di delibera.' },
                { icon: <TrendingUp size={24} className="text-leaf" />, title: 'Tabella di Interoperabilità', text: 'Il report è già strutturato per rispondere alla Tabella di Interoperabilità PMI-Banche, facilitando lo scambio di dati standardizzati.' }
              ].map((bank, i) => (
                <div key={i} className="bg-white rounded-2xl p-9 border border-black/5 flex gap-6 items-start hover:-translate-y-1 hover:shadow-xl transition-all">
                  <div className="w-12 h-12 bg-forest rounded-xl flex items-center justify-center shrink-0">
                    {bank.icon}
                  </div>
                  <div>
                    <h4 className="font-serif text-xl font-bold text-forest mb-2">{bank.title}</h4>
                    <p className="text-sm text-[#546059] leading-relaxed">{bank.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-ink text-white/50 py-20 px-12">
        <div className="max-w-[1200px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12 border-b border-white/5 pb-12">
            <div>
              <div className="flex items-center gap-2">
                <img src="/ESGoBianco.png" alt="ESGo Logo" className="h-[72px] w-auto object-contain" />
              </div>
              <p className="text-sm leading-relaxed max-w-[280px]">La piattaforma italiana per la rendicontazione ESG delle PMI. Semplice, intelligente, conforme.</p>
            </div>
            {['Prodotto', 'Azienda', 'Legale'].map((col) => (
              <div key={col}>
                <h5 className="text-[12px] font-semibold tracking-widest uppercase text-white/60 mb-6">{col}</h5>
                <ul className="space-y-4 text-xs">
                  {col === 'Prodotto' ? (['Come funziona', 'Servizi', 'Integrazione banche'].map(l => <li key={l}><a href="#" className="hover:text-leaf transition-colors">{l}</a></li>)) : 
                   col === 'Azienda' ? (['Chi siamo', 'Contatti', 'Blog'].map(l => <li key={l}><a href="#" className="hover:text-leaf transition-colors">{l}</a></li>)) :
                   (['Privacy Policy', 'Termini', 'Cookie Policy'].map(l => <li key={l}><a href="#" className="hover:text-leaf transition-colors">{l}</a></li>))
                  }
                </ul>
              </div>
            ))}
          </div>
          <div className="flex justify-between items-center text-[10px] tracking-widest uppercase">
            <span>© 2024 VSME Compass S.r.l.</span>
            <span>Conforme EFRAG 2024</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
