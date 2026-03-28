import React from 'react';

const Navbar = ({ onLogin }) => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-12 h-[72px] bg-forest/95 backdrop-blur-md border-b border-leaf/15">
      <a href="#" className="flex items-center gap-2.5 no-underline">
        <img src="/ESGoBianco.png" alt="ESGo Logo" className="h-[84px] w-auto object-contain" />
      </a>
      
      <ul className="hidden md:flex items-center gap-8 list-none">
        {['Cosa Facciamo', 'Perché è Utile', 'Banche', 'Chi Siamo', 'Servizi Offerti', 'Contatti'].map((item) => (
          <li key={item}>
            <a href={`#${item.toLowerCase().replace(/ /g, '-')}`} className="text-sm font-medium text-white/70 hover:text-leaf transition-colors tracking-widest uppercase text-[12px]">
              {item}
            </a>
          </li>
        ))}
      </ul>

      <button 
        onClick={onLogin}
        className="bg-transparent border-[1.5px] border-leaf text-leaf px-[22px] py-[9px] rounded-md font-sans text-[13px] font-semibold tracking-widest hover:bg-leaf hover:text-white transition-all uppercase"
      >
        Accedi
      </button>
    </nav>
  );
};

export default Navbar;
