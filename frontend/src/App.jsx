import { useState } from 'react';
import axios from 'axios';
import { 
  PenTool, 
  Upload, 
  FileText, 
  Type, 
  Download, 
  Wand2, 
  Command, 
  CheckCircle2,
  Settings2,
  AlertCircle 
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
function App() {
  const [activeTab, setActiveTab] = useState('text'); 
  const [inputText, setInputText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  
  // Settings
  const [tone, setTone] = useState('Professional');
  const [length, setLength] = useState('Auto');
  const [format, setFormat] = useState('Paragraphs');
  const [customInstruction, setCustomInstruction] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState('');

  // --- VALIDATION LOGIC ---
  const isInputValid = () => {
    if (activeTab === 'text') {
      return inputText.trim().length > 0;
    } else {
      return selectedFile !== null;
    }
  };

  const getFinalInstruction = () => {
    if (customInstruction.trim() !== '') {
        return customInstruction;
    }
    let instruction = `Rewrite this in a ${tone} tone.`;
    if (length !== 'Auto') instruction += ` Keep the length ${length}.`;
    if (format !== 'Paragraphs') instruction += ` Output format: ${format}.`;
    return instruction;
  };

  const handleTextSubmit = async () => {
    if (!isInputValid()) return; // Double check

    setIsLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/api/rewrite-text`, {
        text: inputText,
        tone: getFinalInstruction()
      });
      setResult(response.data.rewritten);
    } catch (error) {
      alert("Error: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSubmit = async () => {
    if (!selectedFile) return; // Double check

    setIsLoading(true);
    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('tone', getFinalInstruction());

    try {
      const response = await axios.post('http://localhost:8000/api/rewrite-document', formData, {
        responseType: 'blob', 
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `refined_${selectedFile.name}`);
      document.body.appendChild(link);
      link.click();
      setResult("Document refined and downloaded successfully!");
    } catch (error) {
      alert("Error: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 flex items-center justify-center p-4 md:p-8 font-sans">
      
      <div className="w-full max-w-6xl bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl overflow-hidden border border-white/50 flex flex-col md:flex-row min-h-[750px]">
        
        {/* LEFT PANEL: Inputs */}
        <div className="w-full md:w-1/2 p-8 border-r border-indigo-50 flex flex-col">
          
          <div className="flex items-center gap-2 mb-6">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <PenTool className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 tracking-tight">GhostWriter</h1>
          </div>

          {/* Toggle Tabs */}
          <div className="bg-gray-100 p-1 rounded-xl flex mb-6 shadow-inner">
            <button 
              onClick={() => setActiveTab('text')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${activeTab === 'text' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <Type className="w-4 h-4" /> Text
            </button>
            <button 
              onClick={() => setActiveTab('file')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${activeTab === 'file' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <FileText className="w-4 h-4" /> Document
            </button>
          </div>

          {/* Input Area */}
          <div className="flex-1 mb-6 relative">
            {activeTab === 'text' ? (
              <div className="h-full relative">
                <textarea 
                  className="w-full h-full min-h-[200px] p-4 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none text-gray-700 placeholder-gray-400 shadow-sm transition-all"
                  placeholder="Paste your raw text here..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                />
                {inputText.length === 0 && (
                   <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none text-gray-300 flex flex-col items-center">
                     <Type className="w-8 h-8 mb-2 opacity-50" />
                     <span className="text-sm">Start typing...</span>
                   </div>
                )}
              </div>
            ) : (
              <div className="w-full h-full min-h-[200px] border-2 border-dashed border-indigo-200 rounded-xl flex flex-col items-center justify-center bg-indigo-50/50 hover:bg-indigo-50 transition-colors group relative">
                <input type="file" onChange={(e) => setSelectedFile(e.target.files[0])} className="hidden" id="file-upload" accept=".pdf,.docx" />
                <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center w-full h-full justify-center">
                  <div className={`bg-white p-4 rounded-full shadow-md mb-4 transition-transform ${selectedFile ? 'scale-100 ring-2 ring-green-400' : 'group-hover:scale-110'}`}>
                    {selectedFile ? <CheckCircle2 className="w-6 h-6 text-green-500" /> : <Upload className="w-6 h-6 text-indigo-500" />}
                  </div>
                  <span className={`font-medium ${selectedFile ? 'text-green-700' : 'text-indigo-900'}`}>
                    {selectedFile ? selectedFile.name : "Click to upload PDF or Docx"}
                  </span>
                  {!selectedFile && <span className="text-xs text-indigo-400 mt-2">Max size 10MB</span>}
                </label>
                {selectedFile && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}
                    className="absolute top-2 right-2 p-1 bg-white rounded-full shadow-sm hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                    title="Remove file"
                  >
                    <AlertCircle className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Configuration Grid */}
          <div className="bg-white/50 p-4 rounded-xl border border-indigo-100 mb-4 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
               <Settings2 className="w-3 h-3" /> Configuration
            </div>
            
            <div className="grid grid-cols-2 gap-3">
                <div className="col-span-1">
                    <label className="text-[10px] font-semibold text-gray-400 uppercase mb-1 block">Tone</label>
                    <select 
                        value={tone} onChange={(e) => setTone(e.target.value)} 
                        disabled={customInstruction.length > 0}
                        className="w-full p-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                        <option>Professional</option>
                        <option>Academic</option>
                        <option>Casual</option>
                        <option>Persuasive</option>
                        <option>Empathetic</option>
                        <option>Witty</option>
                    </select>
                </div>

                <div className="col-span-1">
                    <label className="text-[10px] font-semibold text-gray-400 uppercase mb-1 block">Length</label>
                    <select 
                        value={length} onChange={(e) => setLength(e.target.value)} 
                        disabled={customInstruction.length > 0}
                        className="w-full p-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                        <option value="Auto">Auto</option>
                        <option value="Concise (Short)">Short / Concise</option>
                        <option value="Detailed (Expand)">Long / Detailed</option>
                        <option value="Max 280 chars">Tweet (280 chars)</option>
                    </select>
                </div>

                <div className="col-span-2">
                    <label className="text-[10px] font-semibold text-gray-400 uppercase mb-1 block">Format</label>
                    <select 
                        value={format} onChange={(e) => setFormat(e.target.value)} 
                        disabled={customInstruction.length > 0}
                        className="w-full p-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                        <option value="Paragraphs">Standard Paragraphs</option>
                        <option value="Bullet Points">Bullet Points</option>
                        <option value="Email">Email Format</option>
                        <option value="HTML">HTML Code</option>
                    </select>
                </div>
            </div>
          </div>

          {/* Custom Command */}
          <div className="relative mb-4">
            <Command className="absolute left-3 top-3.5 w-4 h-4 text-indigo-400" />
            <input 
              type="text" 
              placeholder="Or type custom (e.g. 'Summarize in 50 words')..." 
              value={customInstruction} 
              onChange={(e) => setCustomInstruction(e.target.value)} 
              className="w-full p-3 pl-10 bg-indigo-50 border border-transparent rounded-xl text-indigo-900 placeholder-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all text-sm"
            />
          </div>

          {/* SUBMIT BUTTON */}
          <button 
            onClick={activeTab === 'text' ? handleTextSubmit : handleFileSubmit} 
            disabled={isLoading || !isInputValid()} 
            className={`w-full py-4 rounded-xl font-bold text-white shadow-lg flex items-center justify-center gap-2 transition-all transform 
              ${isLoading || !isInputValid() 
                ? 'bg-gray-300 cursor-not-allowed shadow-none' 
                : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 hover:scale-[1.02] shadow-indigo-500/30'
              }`}
          >
            {isLoading ? (
              <>Processing...</>
            ) : !isInputValid() ? (
              <>Enter Content to Start</>
            ) : (
              <><Wand2 className="w-5 h-5" /> Refine Content</>
            )}
          </button>
        </div>

        {/* RIGHT PANEL: Output */}
        <div className="w-full md:w-1/2 bg-gray-50/50 p-8 flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 translate-y-1/2 -translate-x-1/2"></div>

          <div className="flex items-center justify-between mb-6 relative z-10">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
              <Download className="w-4 h-4" /> Result
            </h3>
            {result && (
              <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full flex items-center gap-1 font-medium">
                <CheckCircle2 className="w-3 h-3" /> Done
              </span>
            )}
          </div>

          <div className="flex-1 bg-white border border-gray-200 rounded-xl p-6 shadow-sm overflow-y-auto relative z-10 max-h-[600px]">
            {result ? (
              <p className="text-gray-700 leading-8 whitespace-pre-wrap font-serif text-lg">
                {result}
              </p>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-300 gap-4">
                <Settings2 className="w-12 h-12 opacity-20" />
                <p className="font-medium">Configure options & click Refine</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;