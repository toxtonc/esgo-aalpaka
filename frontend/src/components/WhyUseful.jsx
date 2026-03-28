import React, { useEffect, useState } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { useInView } from 'react-intersection-observer';

const WhyUseful = () => {
  const controls = useAnimation();
  const [ref, inView] = useInView({ threshold: 0.3, triggerOnce: true });
  const [counts, setCounts] = useState({ e: 0, s: 0, g: 0, m: 0 });

  const targets = { e: 78, s: 91, g: 85, m: 67 };

  useEffect(() => {
    if (inView) {
      controls.start('visible');
      const timer = setInterval(() => {
        setCounts(prev => {
          const next = { ...prev };
          let done = true;
          for (const key in targets) {
            if (next[key] < targets[key]) {
              next[key] = Math.min(next[key] + 2, targets[key]);
              done = false;
            }
          }
          if (done) clearInterval(timer);
          return next;
        });
      }, 20);
      return () => clearInterval(timer);
    }
  }, [inView, controls]);

  return (
    <section className="bg-forest py-24 px-12 relative overflow-hidden text-white" id="perche-utile" ref={ref}>
      <div className="absolute -top-[200px] -right-[200px] w-[600px] h-[600px] bg-leaf/10 rounded-full blur-[100px]"></div>
      
      <div className="max-w-[1200px] mx-auto">
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-widest uppercase text-leaf mb-4 justify-center">
            <span className="w-[30px] h-0.5 bg-leaf"></span>
            Vantaggi concreti
          </div>
          <h2 className="font-serif text-[clamp(32px,4vw,52px)] font-bold text-white leading-[1.15] mb-5">
            Perché ESGo è lo strumento definitivo per i Consulenti
          </h2>
          <p className="text-[17px] font-light text-white/60 leading-relaxed mb-12 max-w-[700px]">
            Offri ai tuoi clienti un servizio a valore aggiunto. Non solo compliance, ma un vero asset strategico per il rating bancario e la supply chain.
          </p>

          <div className="space-y-8 w-full max-w-[800px] text-left">
            {[
              { num: '01', title: 'Rating Bancario e Credito Agevolato', text: 'Aiuta i tuoi clienti ad accedere a tassi migliori. Il report VSME è il documento chiave richiesto dagli istituti di credito per valutare la sostenibilità.' },
              { num: '02', title: 'Adempimenti CSRD e Supply Chain', text: 'Le PMI nello scacchiere delle grandi imprese devono rendicontare. Con ESGo, prepari i tuoi clienti alla trasparenza richiesta dai grandi committenti.' },
              { num: '03', title: 'Produttività e Automazione AI', text: 'Riduci i tempi di compilazione del 90%. Lascia che l\'IA estragga i dati dai PDF mentre tu ti concentri sulla consulenza strategica.' }
            ].map((item, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: i * 0.1 }}
                className="flex gap-5 items-start"
              >
                <div className="w-9 h-9 border-[1.5px] border-leaf/40 rounded-full flex items-center justify-center text-[13px] font-semibold text-leaf shrink-0">
                  {item.num}
                </div>
                <div>
                  <h4 className="font-semibold text-white mb-1.5">{item.title}</h4>
                  <p className="text-sm text-white/55 leading-relaxed">{item.text}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Visualization block removed as per user request */}
      </div>
    </section>
  );
};

export default WhyUseful;
