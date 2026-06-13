import React, { useState, useEffect, useRef } from 'react';
import { Book, FileText, Info, Phone, LogIn, Scale, Send, Upload, User, AlertCircle, CheckCircle2, ChevronRight, Lock, Dog, MessageSquare, ArrowLeft, ArrowUp } from 'lucide-react';

// --- API Utility ---
const apiKey = ""; // API key is provided by the execution environment
const makeGeminiRequest = async (payload, retries = 5) => {
  const delays = [1000, 2000, 4000, 8000, 16000];
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      if (i === retries - 1) throw error;
      await new Promise(res => setTimeout(res, delays[i]));
    }
  }
};

// --- Constants ---
const SUBJECTS = [
  "Legal and Judicial Ethics", "Remedial Law", "Criminal Law", 
  "Labor Law and Social Legislation", "Civil Law", 
  "Political and Public International Law", "Commercial Law", "Taxation Law"
];

const MAX_FREE_QUESTIONS = 10;

// --- Main Application Component ---
export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [user, setUser] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  
  // Quota Tracking: { "Remedial Law": 2, ... }
  const [quotas, setQuotas] = useState({});
  const [activeSubject, setActiveSubject] = useState(null);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navigateTo = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const incrementQuota = (subject) => {
    setQuotas(prev => ({
      ...prev,
      [subject]: (prev[subject] || 0) + 1
    }));
  };

  return (
    <div className="min-h-screen bg-[#FCFAFF] text-gray-800 font-sans selection:bg-purple-200 relative">
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-purple-100 px-6 py-4 flex items-center justify-between">
        <div 
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => navigateTo('home')}
        >
          {/* Custom Logo: Dog + Scale */}
          <div className="relative bg-purple-900 text-white p-2.5 rounded-lg group-hover:bg-purple-800 transition-colors flex items-center justify-center shadow-sm">
            <Dog size={20} />
            <div className="absolute -bottom-1.5 -right-1.5 bg-[#FCFAFF] text-purple-900 rounded-full p-[3px] shadow-sm border border-purple-100">
          <Scale size={12} strokeWidth={2.5} />
        </div>
      </div>
      <span className="font-serif text-xl font-bold tracking-tight text-purple-950">Amicus Mentor</span>
    </div>
    
    <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">
      <button onClick={() => navigateTo('home')} className={`hover:text-purple-900 transition-colors ${currentPage === 'home' && 'text-purple-900'}`}>Home</button>
      <button onClick={() => navigateTo('simulationMenu')} className={`hover:text-purple-900 transition-colors ${['simulationMenu', 'simulation'].includes(currentPage) && 'text-purple-900'}`}>Bar Simulation</button>
      <button onClick={() => navigateTo('digest')} className={`hover:text-purple-900 transition-colors ${currentPage === 'digest' && 'text-purple-900'}`}>Digest Maker</button>
      <button onClick={() => navigateTo('about')} className={`hover:text-purple-900 transition-colors ${currentPage === 'about' && 'text-purple-900'}`}>About Us</button>
      <button onClick={() => navigateTo('contact')} className={`hover:text-purple-900 transition-colors ${currentPage === 'contact' && 'text-purple-900'}`}>Contact</button>
    </div>

    <div>
      {user ? (
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <User size={16} className="text-purple-700" /> {user.name}
              </span>
              <button 
                onClick={() => { setUser(null); navigateTo('home'); }}
                className="text-xs border border-purple-200 text-purple-700 px-3 py-1.5 rounded-md hover:bg-purple-50 transition-colors"
              >
                Logout
              </button>
            </div>
          ) : (
            <button 
              onClick={() => navigateTo('auth')}
              className="flex items-center gap-2 bg-purple-900 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-purple-800 transition-colors shadow-sm"
            >
              <LogIn size={16} /> Sign In
            </button>
          )}
        </div>
      </nav>

      {/* Main Content Area */}
  <main className="max-w-6xl mx-auto px-6 py-12 min-h-[calc(100vh-80px)]">
    {currentPage === 'home' && <HomeView navigateTo={navigateTo} />}
    {currentPage === 'simulationMenu' && (
      <SimulationMenuView 
        navigateTo={navigateTo} 
        setActiveSubject={setActiveSubject} 
        quotas={quotas} 
        user={user} 
      />
    )}
    {currentPage === 'simulation' && (
      <SimulationView 
        subject={activeSubject} 
        navigateTo={navigateTo} 
        quotas={quotas} 
        incrementQuota={incrementQuota} 
        user={user} 
      />
    )}
    {currentPage === 'digest' && <DigestMakerView />}
        {currentPage === 'about' && <AboutView />}
        {currentPage === 'contact' && <ContactView />}
        {currentPage === 'auth' && <AuthView setUser={setUser} navigateTo={navigateTo} />}
      </main>

      {/* Scroll to Top Arrow Button - Left Side */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 left-6 p-3 bg-purple-900/90 text-white rounded-full shadow-lg hover:bg-purple-800 hover:scale-110 hover:-translate-y-1 transition-all duration-300 z-50 flex items-center justify-center animate-in fade-in zoom-in"
          aria-label="Scroll to top"
        >
          <ArrowUp size={20} />
        </button>
      )}
    </div>
  );
}

// --- Helper Functions ---
const renderText = (text) => {
  return text.split('\n').map((line, i) => (
    <span key={i}>
      {line.split(/(\*\*.*?\*\*)/g).map((part, j) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={j} className="font-semibold text-purple-950">{part.slice(2, -2)}</strong>;
        }
        return part;
      })}
      <br />
    </span>
  ));
};

// --- Views ---

function HomeView({ navigateTo }) {
  return (
    <div className="animate-in fade-in duration-500 max-w-4xl mx-auto mt-6">
      <div className="bg-white border border-purple-100 rounded-2xl shadow-sm p-10 md:p-14">
        <h1 className="font-serif text-4xl md:text-5xl font-bold text-purple-950 mb-8 leading-tight text-center md:text-left">
          Welcome to Amicus Mentor.
        </h1>
        <div className="prose prose-purple prose-lg text-gray-700 space-y-6 leading-relaxed max-w-none">
          <p>
            At Amicus Mentor, we believe that success in the Bar Examination is built on consistency, discipline, and strong legal writing skills. While mastering legal concepts is essential, the ability to effectively analyze issues and communicate legal arguments is what sets successful Bar candidates apart.
          </p>
          <p>
            Our platform is designed to help aspiring lawyers develop these skills through meaningful practice and guided learning. By working through previous Bar Examination questions, users can enhance their legal reasoning, improve answer-writing techniques, and gain familiarity with the demands of the examination.
          </p>
          <p>
            Whether you are beginning your Bar review journey or seeking to refine your exam-taking strategies, Amicus Mentor provides the resources and support needed to strengthen your preparation. We are committed to helping future members of the legal profession build confidence, sharpen their skills, and pursue excellence on the path to becoming lawyers.
          </p>
          <p className="font-medium text-purple-900 text-xl italic mt-8 border-l-4 border-purple-400 pl-4">
            Join us and take the next step toward Bar Examination success with Amicus Mentor—your trusted companion in legal learning and professional growth.
          </p>
        </div>
        <div className="mt-12 flex justify-center md:justify-start">
          <button onClick={() => navigateTo('simulationMenu')} className="bg-purple-900 text-white px-8 py-3.5 rounded-xl hover:bg-purple-800 transition-colors font-medium shadow-sm flex items-center justify-center gap-2 text-lg">
            Start Bar Simulation <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}

function SimulationMenuView({ navigateTo, setActiveSubject, quotas, user }) {
  const handleSubjectClick = (subject) => {
    setActiveSubject(subject);
    navigateTo('simulation');
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="mb-16 text-center max-w-3xl mx-auto">
        <h1 className="font-serif text-4xl md:text-5xl font-bold text-purple-950 mb-6 leading-tight">
          Master the Bar Examination.
        </h1>
        <p className="text-md text-gray-600 leading-relaxed max-w-2xl mx-auto">
          Interactive simulations, rigorous grading, and AI-powered case digesting. 
          Experience a minimalist approach to legal excellence with your faithful companion.
        </p>
      </header>

      <div className="mb-8 flex items-center justify-between border-b border-purple-100 pb-4">
        <h2 className="text-2xl font-serif font-semibold text-gray-800 flex items-center gap-2">
          <Book className="text-purple-400" /> Bar Simulation
        </h2>
        {!user && (
          <span className="text-sm text-purple-700 bg-purple-100/50 px-3 py-1 rounded-full flex items-center gap-2 border border-purple-100">
            <Lock size={14}/> 10 Free Questions / Subject
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {SUBJECTS.map((subject, idx) => {
          const attempts = quotas[subject] || 0;
          const remaining = Math.max(0, MAX_FREE_QUESTIONS - attempts);
          const isLocked = !user && remaining === 0;

          return (
            <div 
              key={idx}
              onClick={() => !isLocked && handleSubjectClick(subject)}
              className={`group bg-white border border-purple-100 rounded-xl p-6 hover:shadow-lg transition-all duration-300 relative flex flex-col justify-between h-48 ${isLocked ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:border-purple-300 hover:-translate-y-1'}`}
            >
              <div>
                <h3 className="font-serif font-medium text-lg leading-snug mb-2 text-gray-800 group-hover:text-purple-900">
                  {subject}
                </h3>
                {user ? (
                  <span className="text-xs font-medium text-purple-700 bg-purple-50 px-2 py-1 rounded-md">Unlimited Access</span>
                ) : (
                  <span className={`text-xs font-medium px-2 py-1 rounded-md ${remaining > 0 ? 'text-purple-700 bg-purple-50' : 'text-rose-600 bg-rose-50'}`}>
                    {remaining} free questions left
                  </span>
                )}
              </div>
              <div className="flex justify-between items-center mt-4">
                <span className="text-sm text-gray-400 group-hover:text-purple-600 transition-colors">Start Simulation</span>
                {isLocked ? <Lock size={18} className="text-rose-400" /> : <ChevronRight size={18} className="text-purple-300 group-hover:text-purple-600 transition-colors" />}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SimulationView({ subject, navigateTo, quotas, incrementQuota, user }) {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showRegisterPrompt, setShowRegisterPrompt] = useState(false);
  const chatEndRef = useRef(null);

  const attempts = quotas[subject] || 0;
  const remaining = Math.max(0, MAX_FREE_QUESTIONS - attempts);

  useEffect(() => {
    if (messages.length === 0) {
      handleRequestQuestion();
    }
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const SYSTEM_INSTRUCTION = {
    parts: [{
      text: `You are an expert Philippine Bar Examiner. The user is a bar examinee. 
      Subject: ${subject}
      
      RULES FOR GENERATING QUESTIONS:
      1. Provide a practical, scenario-based bar question.
      2. Start with a bold heading indicating the specific topic (e.g., **[Atty-Client Relationship]**).
      3. DO NOT provide the answer. Wait for the user to answer.
      
      RULES FOR EVALUATING ANSWERS:
      Grade the answer from 0.0 to 5.0 strictly based on these criteria:
      5.0: Correct conclusion, correct legal bases, clear, complete, polished, minimal grammar errors.
      4.0: Correct conclusion, correct legal bases, flawed grammar/presentation.
      3.0: Correct conclusion, incorrect/inapplicable legal bases.
      2.0: Incorrect conclusion, but good legal reasoning/communication.
      1.0: Incorrect conclusion, poor reasoning, but bona fide attempt.
      0.0: No answer, blank, irrelevant.

      FORMAT YOUR EVALUATION AS FOLLOWS:
      **Grade: [X.X]/5.0**
      
      **Feedback:** (Provide brief feedback and correct any grammatical errors).
      
      **Suggested Answer:** (Provide a concise suggested answer using the CRAC method: Conclusion, Rule, Application, Conclusion).
      
      IMPORTANT: After grading, DO NOT generate the next question automatically. Tell the user "Please let me know when you are ready for the next question."`
    }]
  };

  const handleRequestQuestion = async () => {
    if (!user && attempts >= MAX_FREE_QUESTIONS) {
      setShowRegisterPrompt(true);
      return;
    }

    const newMessage = { role: "user", parts: [{ text: `Please generate a bar question for ${subject}.` }] };
    await processInteraction([...messages, newMessage]);
    incrementQuota(subject);
  };

  const handleSubmitAnswer = async () => {
    if (!inputText.trim()) return;
    const newMessage = { role: "user", parts: [{ text: inputText }] };
    setInputText("");
    await processInteraction([...messages, newMessage]);
  };

  const processInteraction = async (chatHistory) => {
    setMessages(chatHistory);
    setIsLoading(true);

    try {
      const payload = {
        contents: chatHistory.map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: m.parts
        })),
        systemInstruction: SYSTEM_INSTRUCTION
      };

      const result = await makeGeminiRequest(payload);
      const textResponse = result.candidates?.[0]?.content?.parts?.[0]?.text;

      if (textResponse) {
        setMessages([...chatHistory, { role: "model", parts: [{ text: textResponse }] }]);
      }
    } catch (error) {
      setMessages([...chatHistory, { role: "model", parts: [{ text: "An error occurred while connecting to the examiner. Please try again." }] }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (showRegisterPrompt) {
    return (
      <div className="max-w-md mx-auto mt-20 text-center animate-in fade-in zoom-in duration-300 bg-white p-10 border border-purple-100 rounded-xl shadow-sm">
        <Lock className="w-12 h-12 text-purple-300 mx-auto mb-4" />
        <h2 className="text-2xl font-serif font-semibold text-purple-950 mb-2">Free Limit Reached</h2>
        <p className="text-gray-600 mb-8">
      You have exhausted your 10 free questions for <strong>{subject}</strong>. 
      Please create a free account to continue your unlimited bar preparation.
    </p>
    <div className="flex gap-4 justify-center">
      <button onClick={() => navigateTo('simulationMenu')} className="px-6 py-2 border border-purple-200 rounded-md hover:bg-purple-50 text-purple-900 transition-colors font-medium">
        Go Back
      </button>
      <button onClick={() => navigateTo('auth')} className="px-6 py-2 bg-purple-900 text-white rounded-md hover:bg-purple-800 transition-colors font-medium">
        Register Now
      </button>
    </div>
  </div>
);
}

return (
<div className="max-w-4xl mx-auto h-[80vh] flex flex-col bg-white border border-purple-100 rounded-xl shadow-sm overflow-hidden animate-in fade-in duration-500">
  {/* Header */}
  <div className="bg-purple-50/50 border-b border-purple-100 p-4 flex items-center justify-between">
    <div className="flex items-center gap-3">
      <button onClick={() => navigateTo('simulationMenu')} className="text-purple-400 hover:text-purple-900 transition-colors">
        <ChevronRight className="rotate-180" />
      </button>
      <h2 className="font-serif text-lg font-medium text-purple-950">{subject} Simulation</h2>
    </div>
    {!user && (
           <span className="text-xs bg-white border border-purple-200 text-purple-700 px-3 py-1 rounded-full font-medium shadow-sm">
             {remaining} free attempts left
           </span>
        )}
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-white">
        {messages.map((msg, idx) => {
          if (msg.role === 'user' && msg.parts[0].text.includes("generate a bar question")) {
             return null; // Hide system triggers from user
          }

          const isAI = msg.role === 'model';
          return (
            <div key={idx} className={`flex ${isAI ? 'justify-start' : 'justify-end'}`}>
              <div className={`max-w-[85%] rounded-2xl p-5 ${isAI ? 'bg-[#FCFAFF] border border-purple-100 shadow-sm text-gray-700 rounded-tl-sm' : 'bg-purple-900 text-white shadow-sm rounded-tr-sm'}`}>
                {isAI && <div className="flex items-center gap-2 mb-3 text-sm font-bold text-purple-400 font-serif"><Scale size={16}/> Bar Examiner</div>}
                <div className={`leading-relaxed ${isAI ? 'prose-sm' : ''}`}>
                  {renderText(msg.parts[0].text)}
                </div>
              </div>
            </div>
          );
        })}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-[#FCFAFF] border border-purple-100 rounded-2xl rounded-tl-sm p-5 shadow-sm flex items-center gap-3">
              <div className="w-2 h-2 bg-purple-300 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-purple-300 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-2 h-2 bg-purple-300 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-purple-100 p-4">
        {messages.length > 0 && messages[messages.length - 1].role === 'model' && messages[messages.length - 1].parts[0].text.includes("next question") ? (
           <button 
             onClick={handleRequestQuestion}
             disabled={isLoading}
             className="w-full py-4 border-2 border-dashed border-purple-200 rounded-xl text-purple-700 hover:bg-purple-50 hover:border-purple-400 transition-all font-medium flex items-center justify-center gap-2"
           >
             <FileText size={18} /> Request Next Question
           </button>
        ) : (
          <div className="flex gap-3">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type your answer based on CRAC format..."
              className="flex-1 resize-none border border-purple-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent min-h-[80px]"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmitAnswer();
                }
              }}
            />
            <button 
              onClick={handleSubmitAnswer}
              disabled={!inputText.trim() || isLoading}
              className="bg-purple-900 text-white px-6 rounded-xl hover:bg-purple-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            >
              <Send size={20} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function DigestMakerView() {
  const [inputText, setInputText] = useState("");
  const [result, setResult] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  // Interactive Chat State
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isChatLoading]);

  const extractTextFromPDF = async (file) => {
    if (!window.pdfjsLib) {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.min.js';
        script.onload = () => {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';
          resolve();
        };
        script.onerror = reject;
        document.head.appendChild(script);
      });
    }
    
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = "";
    // Limit to 50 pages to prevent browser crashing on massive files
    for (let i = 1; i <= Math.min(pdf.numPages, 50); i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map(item => item.str).join(" ");
      fullText += pageText + "\n";
    }
    return fullText;
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type === "application/pdf") {
      setIsLoading(true);
      try {
        const text = await extractTextFromPDF(file);
        setInputText(text);
      } catch (error) {
        alert("Failed to extract text from PDF. Please try pasting the text instead.");
      } finally {
        setIsLoading(false);
      }
    } else {
      const reader = new FileReader();
      reader.onload = (evt) => {
        setInputText(evt.target.result);
      };
      reader.readAsText(file);
    }
  };

  const handleDigest = async () => {
    if (!inputText.trim()) return;
    setIsLoading(true);
    setResult("");
    setChatMessages([]);

    const payload = {
      contents: [{ role: "user", parts: [{ text: `Please digest the following legal case into clear, distinct sections: \n\n**FACTS:**\n**ISSUES:**\n**RULING:**\n\nCase text:\n${inputText}` }] }],
      systemInstruction: {
        parts: [{ text: "You are an expert legal assistant. Extract the salient Facts, Issues, and Ruling from the provided case text. Be concise, accurate, and use a professional legal tone." }]
      }
    };

    try {
      const response = await makeGeminiRequest(payload);
      const digestText = response.candidates?.[0]?.content?.parts?.[0]?.text || "Failed to generate digest.";
      setResult(digestText);
      // Initialize chat with a greeting
      setChatMessages([{ role: "model", parts: [{ text: "I have successfully digested the case. Do you have any follow-up questions regarding the facts, issues, or rulings?" }] }]);
    } catch (error) {
      setResult("An error occurred while digesting the case. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAskQuestion = async () => {
    if (!chatInput.trim()) return;

    const userMsg = { role: "user", parts: [{ text: chatInput }] };
    const newHistory = [...chatMessages, userMsg];
    setChatMessages(newHistory);
    setChatInput("");
    setIsChatLoading(true);

    const payload = {
        contents: newHistory.map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: m.parts
        })),
        systemInstruction: {
            parts: [{ text: `You are Amicus Mentor, an AI legal assistant. Answer the user's questions accurately and concisely based PRIMARILY on the following case text and its digest.\n\nRAW CASE TEXT:\n${inputText}\n\nGENERATED DIGEST:\n${result}` }]
        }
    };

    try {
        const response = await makeGeminiRequest(payload);
        const textResponse = response.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't process that request.";
        setChatMessages([...newHistory, { role: "model", parts: [{ text: textResponse }] }]);
    } catch (error) {
        setChatMessages([...newHistory, { role: "model", parts: [{ text: "An error occurred while connecting to the assistant. Please try again." }] }]);
    } finally {
        setIsChatLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in duration-500">
      
      {!result ? (
        <>
          <header className="mb-10 text-center">
            <h1 className="font-serif text-3xl font-bold text-purple-950 mb-4 flex items-center justify-center gap-3">
              <FileText className="text-purple-700" size={32}/> AI Case Digest Maker
            </h1>
            <p className="text-gray-600 max-w-xl mx-auto">
              Upload a PDF or text file of a Supreme Court decision, or paste the text directly. 
              Amicus Mentor will distill it into Facts, Issues, and Ruling.
            </p>
          </header>

          <div className="max-w-3xl mx-auto bg-white border border-purple-100 rounded-xl shadow-sm p-6 flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-medium text-gray-800">Raw Case Text</h2>
              <label className="cursor-pointer text-sm bg-purple-50 border border-purple-100 hover:bg-purple-100 text-purple-800 py-1.5 px-3 rounded-md flex items-center gap-2 transition-colors">
                <Upload size={14} /> Upload PDF or TXT
                <input type="file" accept=".txt,.pdf" className="hidden" onChange={handleFileUpload} />
              </label>
            </div>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste your case text here or upload a file..."
              className="flex-1 w-full border border-purple-100 rounded-lg p-4 focus:outline-none focus:ring-2 focus:ring-purple-400 min-h-[400px] resize-none text-sm font-mono text-gray-600 bg-[#FCFAFF]"
            />
            <button 
              onClick={handleDigest}
              disabled={!inputText.trim() || isLoading}
              className="mt-6 w-full bg-purple-900 text-white py-3 rounded-lg hover:bg-purple-800 disabled:opacity-50 transition-colors font-medium flex items-center justify-center gap-2"
            >
              {isLoading ? <span className="animate-pulse">Digesting Case...</span> : "Digest Case"}
            </button>
          </div>
        </>
      ) : (
        <>
          <header className="mb-6 flex justify-between items-end border-b border-purple-100 pb-4">
            <div>
              <h1 className="font-serif text-2xl font-bold text-purple-950 flex items-center gap-3">
                 Case Digest & Analysis
              </h1>
              <p className="text-sm text-gray-500 mt-1">Review the AI generated digest or ask follow-up questions.</p>
            </div>
            <button 
              onClick={() => { setResult(""); setChatMessages([]); }} 
              className="text-sm text-purple-700 hover:text-purple-900 flex items-center gap-2 bg-purple-50 px-4 py-2 rounded-md"
            >
              <ArrowLeft size={16} /> Digest Another Case
            </button>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[75vh]">
            {/* Digest Output Column */}
            <div className="bg-white border border-purple-100 rounded-xl shadow-sm p-6 overflow-y-auto">
              <h2 className="font-medium text-gray-800 mb-4 border-b border-purple-100 pb-2 flex items-center gap-2">
                <FileText size={18} className="text-purple-400"/> Digested Output
              </h2>
              <div className="prose prose-purple prose-sm max-w-none text-gray-700">
                {result.split('\n').map((line, i) => (
                  <span key={i}>
                    {line.split(/(\*\*.*?\*\*)/g).map((part, j) => {
                      if (part.startsWith('**') && part.endsWith('**')) {
                        return <strong key={j} className="font-serif text-purple-900 text-lg block mt-5 mb-2 border-b border-purple-50 pb-1">{part.slice(2, -2)}</strong>;
                      }
                      return part;
                    })}
                    <br />
                  </span>
                ))}
              </div>
            </div>

            {/* Interactive Chat Column */}
            <div className="flex flex-col bg-white border border-purple-100 rounded-xl shadow-sm overflow-hidden">
              <div className="bg-purple-50/50 border-b border-purple-100 p-4">
                <h2 className="font-medium text-gray-800 flex items-center gap-2">
                  <MessageSquare size={18} className="text-purple-400"/> Interactive Case Analysis
                </h2>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#FCFAFF]">
                {chatMessages.map((msg, idx) => {
                  const isAI = msg.role === 'model';
                  return (
                    <div key={idx} className={`flex ${isAI ? 'justify-start' : 'justify-end'}`}>
                      <div className={`max-w-[85%] rounded-2xl p-4 ${isAI ? 'bg-white border border-purple-100 shadow-sm text-gray-700 rounded-tl-sm' : 'bg-purple-900 text-white shadow-sm rounded-tr-sm'}`}>
                        {isAI && <div className="flex items-center gap-2 mb-2 text-xs font-bold text-purple-400 font-serif"><Scale size={14}/> Amicus Mentor</div>}
                        <div className={`leading-relaxed text-sm ${isAI ? 'prose-sm' : ''}`}>
                          {renderText(msg.parts[0].text)}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {isChatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-purple-100 rounded-2xl rounded-tl-sm p-4 shadow-sm flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-purple-300 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-purple-300 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-1.5 h-1.5 bg-purple-300 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <div className="p-3 border-t border-purple-100 bg-white flex gap-2">
                 <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask a question about the case..."
                    className="flex-1 border border-purple-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAskQuestion();
                    }}
                  />
                  <button 
                    onClick={handleAskQuestion}
                    disabled={!chatInput.trim() || isChatLoading}
                    className="bg-purple-900 text-white px-4 rounded-lg hover:bg-purple-800 disabled:opacity-50 transition-colors flex items-center justify-center"
                  >
                    <Send size={16} />
                  </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function AuthView({ setUser, navigateTo }) {
  const [isLogin, setIsLogin] = useState(true);
  const [regStep, setRegStep] = useState('form'); // 'form', 'payment', 'success'
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [paymentProof, setPaymentProof] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLogin) {
      if (email) {
        setUser({ name: name || email.split('@')[0] || "User", email });
        navigateTo('home');
      }
    } else {
      setRegStep('payment');
    }
  };

  const handlePaymentConfirm = () => {
    setRegStep('success');
  };

  if (!isLogin && regStep === 'payment') {
    return (
      <div className="max-w-md mx-auto mt-10 bg-white border border-purple-100 rounded-xl shadow-sm p-8 animate-in zoom-in-95 duration-300">
        <div className="text-center mb-8">
          <div className="inline-flex relative bg-purple-900 text-white p-3 rounded-xl mb-4 shadow-md">
             <Scale size={28} />
          </div>
          <h2 className="text-2xl font-serif font-bold text-purple-950">Unlock Full Access</h2>
          <p className="text-sm text-gray-500 mt-2">Registration fee for unlimited bar simulations.</p>
          <div className="text-3xl font-bold text-purple-900 mt-4">Php 1,000.00</div>
        </div>

        <div className="space-y-3 mb-6">
          <p className="text-sm font-medium text-gray-700">Select Payment Method:</p>
          {['GCash', 'PayMaya', 'UnionBank'].map(method => (
            <label key={method} className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${paymentMethod === method ? 'border-purple-600 bg-purple-50' : 'border-gray-200 hover:border-purple-300'}`}>
              <input 
                type="radio" 
                name="payment" 
                value={method} 
                checked={paymentMethod === method}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="text-purple-600 focus:ring-purple-500"
              />
              <span className="font-medium text-gray-800">{method}</span>
            </label>
          ))}
        </div>

        <div className="mb-8 text-left">
          <label className="block text-sm font-medium text-gray-700 mb-2">Upload Proof of Payment</label>
          <label className="cursor-pointer bg-purple-50 border border-purple-200 hover:bg-purple-100 text-purple-800 py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors w-full border-dashed">
            <Upload size={18} /> 
            <span className="truncate max-w-[200px]">{paymentProof ? paymentProof.name : "Choose File or Image"}</span>
            <input type="file" accept="image/*,.pdf" className="hidden" onChange={(e) => setPaymentProof(e.target.files[0])} />
          </label>
        </div>

        <button 
          onClick={handlePaymentConfirm}
          disabled={!paymentMethod || !paymentProof}
          className="w-full bg-purple-900 text-white font-medium py-3 rounded-md hover:bg-purple-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
        >
          Confirm Payment
        </button>
        <button 
          onClick={() => setRegStep('form')}
          className="w-full mt-3 bg-white text-purple-900 border border-purple-200 font-medium py-3 rounded-md hover:bg-purple-50 transition-colors"
        >
          Back
        </button>
      </div>
    );
  }

  if (!isLogin && regStep === 'success') {
    return (
      <div className="max-w-md mx-auto mt-10 bg-white border border-purple-100 rounded-xl shadow-sm p-8 animate-in zoom-in-95 duration-300 text-center">
        <CheckCircle2 className="mx-auto text-emerald-500 mb-6" size={56} />
        <h2 className="text-2xl font-serif font-bold text-purple-950 mb-3">Payment Under Review</h2>
        <p className="text-gray-600 mb-8 leading-relaxed">
          Thank you for registering, {name}! We have successfully received your payment of Php 1,000.00 via {paymentMethod} and your uploaded proof of payment. 
          <br/><br/>
          Your account access is currently pending approval to ensure the payment is reflected on our end. Once confirmed, you can log in with your details to get full access to the entire platform—completely removing the 10 trials per notebook limit.
        </p>
        <button 
          onClick={() => { setIsLogin(true); setRegStep('form'); navigateTo('home'); }}
          className="w-full bg-purple-900 text-white font-medium py-3 rounded-md hover:bg-purple-800 transition-colors shadow-sm"
        >
          Return to Home
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto mt-10 bg-white border border-purple-100 rounded-xl shadow-sm p-8 animate-in zoom-in-95 duration-300">
      <div className="text-center mb-8">
        <div className="inline-flex relative bg-purple-900 text-white p-3 rounded-xl mb-4 shadow-md">
           <Dog size={28} />
           <div className="absolute -bottom-1 -right-1 bg-white text-purple-900 rounded-full p-0.5 shadow-sm">
             <Scale size={14} strokeWidth={2.5} />
           </div>
        </div>
        <h2 className="text-2xl font-serif font-bold text-purple-950">
          {isLogin ? 'Welcome Back' : 'Join Amicus Mentor'}
        </h2>
        <p className="text-sm text-gray-500 mt-2">
          {isLogin ? 'Sign in to continue your bar preparation.' : 'Register for unlimited bar simulation questions.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {!isLogin && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input 
                required 
                type="text" 
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full border border-purple-200 rounded-md p-2.5 focus:ring-2 focus:ring-purple-400 focus:outline-none"
                placeholder="e.g. Clarence Darrow"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
              <input 
                required 
                type="tel" 
                value={contact}
                onChange={e => setContact(e.target.value)}
                className="w-full border border-purple-200 rounded-md p-2.5 focus:ring-2 focus:ring-purple-400 focus:outline-none"
                placeholder="e.g. 0917 123 4567"
              />
            </div>
          </>
        )}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
          <input 
            required 
            type="email" 
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full border border-purple-200 rounded-md p-2.5 focus:ring-2 focus:ring-purple-400 focus:outline-none"
            placeholder="counsel@example.com"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <input 
            required 
            type="password" 
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full border border-purple-200 rounded-md p-2.5 focus:ring-2 focus:ring-purple-400 focus:outline-none"
            placeholder="••••••••"
          />
        </div>
        <button 
          type="submit" 
          className="w-full bg-purple-900 text-white font-medium py-3 rounded-md hover:bg-purple-800 transition-colors mt-6 shadow-sm"
        >
          {isLogin ? 'Sign In' : 'Proceed to Payment'}
        </button>
      </form>

      <div className="mt-8 text-center text-sm text-gray-600">
        {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
        <button 
          onClick={() => { setIsLogin(!isLogin); setRegStep('form'); }}
          className="font-medium text-purple-900 hover:underline"
        >
          {isLogin ? 'Register now' : 'Sign in'}
        </button>
      </div>
    </div>
  );
}

function AboutView() {
  return (
    <div className="max-w-3xl mx-auto animate-in fade-in duration-500 text-gray-800">
      <h1 className="font-serif text-4xl font-bold mb-8 border-b border-purple-100 pb-4 text-purple-950">About Amicus Mentor</h1>
      <div className="prose prose-purple prose-lg">
        <p className="lead text-xl text-purple-700 font-serif italic mb-6">
          Your faithful companion bridging the gap between legal theory and bar exam reality.
        </p>
        <p className="mb-4">
          Amicus Mentor is a dedicated platform designed specifically for law students and bar reviewees in the Philippines. We understand that passing the bar requires more than just memorization; it demands rigorous practice, structured reasoning, and precise articulation.
        </p>
        <p className="mb-4">
          Our AI-powered <strong>Bar Simulation</strong> engine acts as your personal examiner. It evaluates your answers using the rigorous criteria implemented by the Supreme Court, providing instant, actionable feedback based on the established CRAC (Conclusion, Rule, Application, Conclusion) methodology.
        </p>
        <p className="mb-8">
          Additionally, our <strong>Digest Maker</strong> tool assists students in managing the overwhelming volume of required readings by efficiently extracting the salient Facts, Issues, and Rulings from lengthy jurisprudence, now with an interactive AI assistant to answer your case-specific questions.
        </p>
        <h3 className="font-serif text-2xl font-semibold mb-4 text-purple-900">Our Grading Standard</h3>
        <ul className="space-y-3 bg-white p-6 border border-purple-100 rounded-xl shadow-sm">
          <li className="flex items-start gap-3">
            <CheckCircle2 className="text-purple-600 shrink-0 mt-1" size={20}/>
            <span><strong>5.0 Points:</strong> Correct conclusion, legal bases, polished presentation.</span>
          </li>
          <li className="flex items-start gap-3">
            <CheckCircle2 className="text-purple-500 shrink-0 mt-1" size={20}/>
            <span><strong>4.0 Points:</strong> Correct conclusion and bases, but flawed grammar.</span>
          </li>
          <li className="flex items-start gap-3">
            <AlertCircle className="text-fuchsia-500 shrink-0 mt-1" size={20}/>
            <span><strong>3.0 Points:</strong> Correct conclusion, incorrect or inapplicable legal bases.</span>
          </li>
          <li className="flex items-start gap-3">
            <AlertCircle className="text-pink-500 shrink-0 mt-1" size={20}/>
            <span><strong>2.0 Points:</strong> Incorrect conclusion, but demonstrates good legal reasoning.</span>
          </li>
          <li className="flex items-start gap-3">
            <AlertCircle className="text-rose-500 shrink-0 mt-1" size={20}/>
            <span><strong>1.0 Point:</strong> Incorrect conclusion, poor reasoning, but bona fide attempt.</span>
          </li>
        </ul>
      </div>
    </div>
  );
}

function ContactView() {
  return (
    <div className="max-w-3xl mx-auto animate-in fade-in duration-500">
      <h1 className="font-serif text-4xl font-bold mb-8 border-b border-purple-100 pb-4 text-purple-950">Contact Us</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div>
          <h3 className="font-medium text-lg mb-4 text-gray-800">Get in Touch</h3>
          <p className="text-gray-600 mb-8 leading-relaxed">
            Have questions about your bar review progress? Encountered an issue with the AI grader? Our support team is here to assist you on your journey to becoming a lawyer.
          </p>
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-gray-700">
              <Info className="text-purple-400" /> support@amicusmentor.ph
            </div>
            <div className="flex items-center gap-3 text-gray-700">
              <Phone className="text-purple-400" /> +63 (2) 8123 4567
            </div>
          </div>
        </div>
        
        <form className="bg-white p-6 border border-purple-100 rounded-xl shadow-sm space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input type="text" className="w-full border border-purple-200 rounded-md p-2 focus:ring-2 focus:ring-purple-400 focus:outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" className="w-full border border-purple-200 rounded-md p-2 focus:ring-2 focus:ring-purple-400 focus:outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
            <textarea className="w-full border border-purple-200 rounded-md p-2 focus:ring-2 focus:ring-purple-400 focus:outline-none h-32 resize-none"></textarea>
          </div>
          <button type="button" className="w-full bg-purple-900 text-white font-medium py-2.5 rounded-md hover:bg-purple-800 transition-colors shadow-sm">
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
}