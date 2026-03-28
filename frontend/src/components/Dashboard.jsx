import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { motion } from 'framer-motion';
import { Send, User, Bot, Loader2, Upload, FileText, CheckCircle, Trash2, Download, Wand2, Landmark } from 'lucide-react';
import { sendMessage, uploadFiles, deleteFile, fillExcel, autoFillExcel } from '../services/api';

const Dashboard = ({ onLogout }) => {
  const [companies, setCompanies] = useState(() => {
    const saved = localStorage.getItem('vsme_companies');
    return saved ? JSON.parse(saved) : ['Azienda SRL', 'EcoSviluppo SpA'];
  });

  const [selectedCompany, setSelectedCompany] = useState(() => {
    return localStorage.getItem('vsme_selected_company') || companies[0];
  });

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isCompiling, setIsCompiling] = useState(false);
  const [bankReportLoading, setBankReportLoading] = useState(null);

  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem(`vsme_chat_${selectedCompany}`);
    return saved ? JSON.parse(saved) : [{ role: 'bot', content: `Ciao! Sono il tuo assistente per la compilazione del report VSME per ${selectedCompany} 🌿\n\nCome posso aiutarti oggi?` }];
  });

  const [files, setFiles] = useState(() => {
    const saved = localStorage.getItem(`vsme_files_${selectedCompany}`);
    return saved ? JSON.parse(saved) : [];
  });

  const [extractedContext, setExtractedContext] = useState(() => {
    return localStorage.getItem(`vsme_context_${selectedCompany}`) || '';
  });

  // Re-load data when company changes
  useEffect(() => {
    const chatKey = `vsme_chat_${selectedCompany}`;
    const filesKey = `vsme_files_${selectedCompany}`;
    const contextKey = `vsme_context_${selectedCompany}`;

    const savedChat = localStorage.getItem(chatKey);
    const savedFiles = localStorage.getItem(filesKey);
    const savedContext = localStorage.getItem(contextKey);

    setMessages(savedChat ? JSON.parse(savedChat) : [{ role: 'bot', content: `Ciao! Sono il tuo assistente per la compilazione del report VSME per ${selectedCompany} 🌿\n\nCome posso aiutarti oggi?` }]);
    setFiles(savedFiles ? JSON.parse(savedFiles) : []);
    setExtractedContext(savedContext || '');
  }, [selectedCompany]);

  // Persist companies and selection
  useEffect(() => {
    localStorage.setItem('vsme_companies', JSON.stringify(companies));
  }, [companies]);

  useEffect(() => {
    localStorage.setItem('vsme_selected_company', selectedCompany);
  }, [selectedCompany]);

  // Persist company-specific data
  useEffect(() => {
    localStorage.setItem(`vsme_chat_${selectedCompany}`, JSON.stringify(messages));
  }, [messages, selectedCompany]);

  useEffect(() => {
    localStorage.setItem(`vsme_files_${selectedCompany}`, JSON.stringify(files));
  }, [files, selectedCompany]);

  useEffect(() => {
    localStorage.setItem(`vsme_context_${selectedCompany}`, extractedContext);
  }, [extractedContext, selectedCompany]);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const companyContext = {
      user_uploaded_data: extractedContext
    };

    const response = await sendMessage(input, companyContext);
    setMessages(prev => [...prev, { role: 'bot', content: response }]);
    setIsLoading(false);
  };

  const onFileChange = async (e) => {
    const newFiles = Array.from(e.target.files);
    setIsUploading(true);
    try {
      const result = await uploadFiles(newFiles);
      console.log("Upload Result:", result);
      if (result.extracted_content) {
        console.log("Extracted Content Length:", result.extracted_content.length);
        setExtractedContext(prev => {
          const newContext = prev + "\n" + result.extracted_content;
          console.log("Updated Total Context Length:", newContext.length);
          return newContext;
        });
      }
      setFiles(prev => [...prev, ...newFiles.map(f => ({ name: f.name, size: f.size, status: 'Analizzato ✓' }))]);
      setIsUploading(false);
    } catch (err) {
      console.error("Upload error details:", err);
      alert("Errore caricamento file");
      setIsUploading(false);
    }
  };

  const handleGenerateBankReport = (filename) => {
    setBankReportLoading(filename);
    setTimeout(() => {
      // Create a dummy PDF blob
      const blob = new Blob(['%PDF-1.4\n%Mock Bank Report Content'], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `report banca ${selectedCompany}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      setBankReportLoading(null);
    }, 4000);
  };

  const handleDeleteFile = async (fileName) => {
    if (!window.confirm(`Vuoi eliminare definitivamente il file ${fileName}?`)) return;
    
    try {
      await deleteFile(fileName);
      setFiles(prev => prev.filter(f => f.name !== fileName));
      // Reset extracted context on delete to be safe, or we could filter it if we tracked provenance
      // For a hackathon, clearing is safer to ensure consistency
      setExtractedContext('');
      alert("File eliminato. Chat resettata per coerenza dati.");
    } catch (err) {
      alert("Errore durante l'eliminazione");
    }
  };

  const handleCompile = async (fileName) => {
    if (!fileName.includes('.xls')) return;

    if (!extractedContext || extractedContext.length < 50) {
       alert("L'IA ha bisogno di più contesto per compilare il file. Assicurati di aver caricato dei PDF con i dati aziendali prima.");
       return;
    }

    setIsCompiling(true);
    try {
      const response = await autoFillExcel(fileName, extractedContext);
      if (response.status === 'success') {
        const downloadUrl = `http://localhost:8000/api/documents/download/${response.filled_file}`;
        
        // Update file state to mark as compiled and store link
        setFiles(prev => prev.map(f => {
          if (f.name === fileName) {
            return { ...f, status: 'Compilato ✓', isCompiled: true, downloadLink: downloadUrl };
          }
          return f;
        }));
        
        alert("🎉 Foglio Excel compilato con successo dall'IA!");
      } else {
        alert("Ops! " + response.message);
      }
    } catch (error) {
      alert("Errore di connessione con il motore IA durante la compilazione.");
    }
    setIsCompiling(false);
  };

  return (
    <div className="min-h-screen bg-[#f0f4f1] flex flex-col font-sans">
      {/* Mini Nav */}
      <nav className="h-16 bg-forest flex items-center justify-between px-8 text-white shrink-0">
        <div className="flex items-center gap-2">
          <img src="/ESGoBianco.png" alt="ESGo Logo" className="h-[80px] w-auto object-contain" />
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-white/70 font-medium italic">Commercialista / Consulente</span>
          <button onClick={onLogout} className="text-xs border border-white/20 px-3 py-1.5 rounded-md hover:bg-white/10 transition-all uppercase tracking-widest">Esci</button>
        </div>
      </nav>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 max-w-[1400px] mx-auto w-full overflow-hidden">
        {/* Chat Area */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-black/5 shadow-sm flex flex-col overflow-hidden">
          <div className="p-6 border-b border-gray-50 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden shrink-0 border border-mist">
              <img src="/esgo-icon.png" alt="ESGo Bot" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 flex justify-between items-center">
              <div>
                <select 
                  value={selectedCompany}
                  onChange={(e) => {
                    if (e.target.value === 'ADD_NEW') {
                      const name = prompt("Inserisci il nome della nuova impresa:");
                      if (name && name.trim()) {
                        setCompanies(prev => [...prev, name.trim()]);
                        setSelectedCompany(name.trim());
                      }
                    } else {
                      setSelectedCompany(e.target.value);
                    }
                  }}
                  className="bg-transparent font-semibold text-forest focus:outline-none cursor-pointer hover:text-leaf transition-colors appearance-none"
                  style={{ backgroundImage: 'none' }}
                >
                  {companies.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                  <option value="ADD_NEW">➕ Aggiungi Impresa...</option>
                </select>
                <p className="text-xs text-leaf flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> Online
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => {
                    if (companies.length <= 1) {
                      alert("Devi avere almeno un'impresa nella lista.");
                      return;
                    }
                    if (window.confirm(`Sei sicuro di voler eliminare l'impresa "${selectedCompany}"? Tutti i dati associati verranno rimossi.`)) {
                      const companyToRemove = selectedCompany;
                      const newCompanies = companies.filter(c => c !== companyToRemove);
                      
                      // Cleanup localStorage for this company
                      localStorage.removeItem(`vsme_chat_${companyToRemove}`);
                      localStorage.removeItem(`vsme_files_${companyToRemove}`);
                      localStorage.removeItem(`vsme_context_${companyToRemove}`);
                      
                      setCompanies(newCompanies);
                      setSelectedCompany(newCompanies[0]);
                    }
                  }}
                  title="Elimina Impresa Corrente"
                  className="p-1.5 text-sage/40 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
                <button 
                  onClick={() => {
                    if(window.confirm('Vuoi ripulire la cronologia della chat?')) {
                      setMessages([{ role: 'bot', content: 'Ciao! Sono il tuo assistente per la compilazione del report VSME 🌿\n\nCome posso aiutarti oggi?' }]);
                      setExtractedContext('');
                    }
                  }} 
                  className="text-xs text-sage/60 hover:text-forest transition-colors"
                >
                  Nuova Chat
                </button>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-3 max-w-[90%] ${msg.role === 'user' ? 'flex-row-reverse ml-auto' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 overflow-hidden border border-mist ${msg.role === 'user' ? 'bg-forest text-white' : 'bg-white'}`}>
                  {msg.role === 'user' ? <User size={16} /> : <img src="/esgo-icon.png" alt="ESGo Bot" className="w-full h-full object-cover" />}
                </div>
                <div className={`p-4 rounded-2xl text-[14px] leading-relaxed overflow-hidden ${msg.role === 'user' ? 'bg-forest text-white rounded-tr-none' : 'bg-[#f0f7f2] text-forest rounded-tl-none'}`}>
                  {msg.role === 'user' ? (
                    msg.content
                  ) : (
                    <div className="prose prose-sm prose-forest max-w-none prose-p:my-2 prose-headings:my-3 prose-headings:font-serif prose-headings:text-forest prose-strong:text-forest prose-ul:my-2 prose-li:my-0.5">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-3">
                 <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center animate-pulse overflow-hidden shrink-0 border border-mist">
                   <img src="/esgo-icon.png" alt="ESGo Bot" className="w-full h-full object-cover" />
                 </div>
                 <div className="bg-[#f0f7f2] p-4 rounded-2xl flex gap-1 items-center">
                    <div className="w-1.5 h-1.5 bg-sage rounded-full"></div>
                    <div className="w-1.5 h-1.5 bg-sage rounded-full"></div>
                    <div className="w-1.5 h-1.5 bg-sage rounded-full"></div>
                 </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="p-6 border-t border-gray-50 flex gap-3">
            <textarea 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
              placeholder="Chiedi aiuto sulla compilazione del VSME..."
              className="flex-1 bg-cream border border-mist rounded-xl p-3 text-sm text-forest focus:outline-none focus:border-leaf resize-none h-12"
            />
            <button 
              onClick={handleSend}
              disabled={isLoading}
              className="w-12 h-12 bg-gradient-to-br from-moss to-sage rounded-xl flex items-center justify-center text-white hover:opacity-90 disabled:opacity-50 transition-all"
            >
              <Send size={18} />
            </button>
          </div>
        </div>

        {/* Sidebar Space */}
        <div className="lg:col-span-4 flex flex-col gap-6">


           <div className="bg-white rounded-3xl p-8 border border-black/5 shadow-sm flex-1">
             <h4 className="font-serif text-xl font-bold text-forest mb-2">Carica Documenti</h4>
             <p className="text-xs text-sage/70 mb-6">Trascina i file per l'analisi IA</p>
             
             <label className="border-2 border-dashed border-mist rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-leaf/5 transition-all mb-6">
                <input type="file" multiple className="hidden" onChange={onFileChange} />
                <div className="text-3xl mb-3">📂</div>
                <h5 className="text-sm font-semibold text-forest">Sfoglia dal computer</h5>
                <p className="text-xs text-sage/60 mt-1">PDF, XLSX, CSV sono supportati</p>
             </label>

             <div className="space-y-3">
               {files.map((file, i) => (
                 <div key={i} className="flex items-center gap-3 p-3 bg-cream rounded-xl border border-mist animate-in slide-in-from-left">
                   <div className="w-10 h-10 bg-forest rounded-lg flex items-center justify-center text-white shrink-0">
                     <FileText size={20} />
                   </div>
                   
                   <div className="flex-1 min-w-0">
                     <div className="text-xs font-bold text-forest truncate">{file.name}</div>
                     <div className="flex items-center gap-2 mt-0.5">
                       <span className="text-[10px] text-sage/60">{(file.size / 1024).toFixed(1)} KB</span>
                       <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold border ${
                         file.isCompiled 
                           ? 'bg-leaf/10 text-leaf border-leaf/20' 
                           : 'bg-sage/10 text-sage border-sage/20'
                       }`}>
                         {file.isCompiled ? 'Compilato ✓' : 'Analizzato ✓'}
                       </span>
                     </div>
                   </div>
                   
                   <div className="flex items-center gap-1 shrink-0">
                     {file.name.includes('.xls') && !file.isCompiled && (
                       <button 
                         onClick={() => handleCompile(file.name)}
                         title="Richiedi Compilazione IA"
                         disabled={isCompiling}
                         className="p-1.5 text-forest hover:text-leaf transition-colors disabled:opacity-50"
                       >
                         {isCompiling ? <Loader2 size={14} className="animate-spin" /> : <Wand2 size={14} />}
                       </button>
                     )}

                     {file.name.includes('.xls') && file.isCompiled && (
                       <div className="flex items-center gap-1 border-l border-mist pl-1">
                         <button 
                           onClick={() => {
                             const downloadUrl = `${file.downloadLink}?cleanup=true`;
                             window.open(downloadUrl, '_blank');
                             // UI Cleanup
                             setTimeout(() => {
                               const updatedFiles = files.filter(f => f.name === file.name);
                               setFiles(updatedFiles);
                               localStorage.setItem(`files_${selectedCompany}`, JSON.stringify(updatedFiles));
                             }, 1500);
                           }}
                           title="Scarica Report"
                           className="p-1.5 text-leaf hover:text-forest transition-colors flex flex-col items-center"
                         >
                           <Download size={14} />
                           <span className="text-[8px] font-bold uppercase tracking-tight">Scarica</span>
                         </button>

                         <button 
                           onClick={() => handleGenerateBankReport(file.name)}
                           title="Genera Report per la Banca"
                           disabled={bankReportLoading === file.name}
                           className="p-1.5 text-blue-600 hover:text-blue-800 transition-colors flex flex-col items-center border-l border-mist/50 ml-1 pl-1"
                         >
                           {bankReportLoading === file.name ? <Loader2 size={14} className="animate-spin" /> : <Landmark size={14} />}
                           <span className="text-[8px] font-bold uppercase tracking-tight text-center leading-none">Report<br/>Banca</span>
                         </button>
                       </div>
                     )}

                     <button 
                       onClick={() => handleDeleteFile(file.name)}
                       className="p-1.5 text-sage/40 hover:text-red-500 transition-colors ml-1"
                     >
                       <Trash2 size={14} />
                     </button>
                   </div>
                 </div>
               ))}
               {isUploading && (
                  <div className="flex items-center justify-center p-4">
                    <Loader2 className="animate-spin text-leaf" size={24} />
                  </div>
               )}
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
