import React from 'react';
import { motion } from 'framer-motion';

const Hero = ({ onStart }) => {
  return (
    <section className="min-h-screen bg-forest flex items-center relative overflow-hidden px-12 pt-[120px] pb-20">
      <div className="absolute inset-0 hero-gradient"></div>
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(#6aab7e 1px, transparent 1px), linear-gradient(90deg, #6aab7e 1px, transparent 1px)', backgroundSize: '60px 60px' }}></div>
      
      <div className="relative max-w-[800px] mx-auto text-center flex flex-col items-center">

        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="font-serif text-[clamp(42px,6vw,76px)] font-bold text-white leading-[1.1] mb-6 tracking-tight"
        >
          Valore per i tuoi clienti,<br />
          <em className="italic text-leaf not-italic font-normal">Report VSME</em> semplificato
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-lg font-light text-white/70 leading-relaxed mb-12 max-w-[640px]"
        >
          Proponi ai tuoi clienti la rendicontazione ESG professionale. ESGo trasforma i dati aziendali in report VSME certificati, ottimizzando l'accesso al credito bancario e la forza competitiva delle PMI.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex gap-4 flex-wrap justify-center"
        >
          <button onClick={onStart} className="bg-gradient-to-br from-leaf to-sage text-white px-9 py-4 rounded-lg font-semibold text-[15px] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-leaf/40 transition-all">
            Inizia Ora
          </button>
          <button className="bg-transparent text-white px-9 py-4 border-[1.5px] border-white/25 rounded-lg font-medium text-[15px] hover:border-white hover:bg-white/5 transition-all">
            Scopri di più
          </button>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
