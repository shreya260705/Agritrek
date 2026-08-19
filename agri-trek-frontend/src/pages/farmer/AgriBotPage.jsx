import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles, Sprout, CloudRain, Map } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const AgriBotPage = () => {
  const { user } = useAuth();
  
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  const [lands, setLands] = useState([]);
  const [selectedLand, setSelectedLand] = useState(null);
  const [isFetchingLands, setIsFetchingLands] = useState(true);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, selectedLand]);

  // Fetch Lands on Mount
  useEffect(() => {
    const fetchLands = async () => {
      try {
        const response = await api.get('/api/lands');
        const fetchedLands = response.data.data || [];
        setLands(fetchedLands);
        
        if (fetchedLands.length === 0) {
          setMessages([{ 
            id: Date.now(), 
            type: 'bot', 
            text: `Hello ${user?.name || 'Farmer'}! I am your Agri-Trek AI Assistant. It looks like you haven't registered any land yet. Please register your land to get personalized agricultural advice.`, 
            isInitial: true 
          }]);
        } else if (fetchedLands.length === 1) {
          setSelectedLand(fetchedLands[0]);
          setMessages([{ 
            id: Date.now(), 
            type: 'bot', 
            text: `Hello ${user?.name || 'Farmer'}! I have analyzed your data for "${fetchedLands[0].title}". How can I help you optimize your yield today?`, 
            isInitial: true 
          }]);
        } else {
          // Multiple lands, prompt user to select
          setMessages([{ 
            id: Date.now(), 
            type: 'bot', 
            text: `Hello ${user?.name || 'Farmer'}! You have multiple lands registered. Please select which land you want to discuss so I can provide precise advice.`, 
            isInitial: true 
          }]);
        }
      } catch (error) {
        console.error('Failed to fetch lands', error);
        setMessages([{ 
          id: Date.now(), 
          type: 'bot', 
          text: `Hello ${user?.name || 'Farmer'}! I am having trouble accessing your land data right now, but I can still answer general farming questions.`, 
          isInitial: true 
        }]);
      } finally {
        setIsFetchingLands(false);
      }
    };
    
    fetchLands();
  }, [user?.name]);

  const handleLandSelect = (land) => {
    setSelectedLand(land);
    setMessages(prev => [
      ...prev,
      { id: Date.now(), type: 'user', text: `Let's discuss my land: ${land.title}` },
      { id: Date.now() + 1, type: 'bot', text: `Great! I'm now analyzing the data for "${land.title}" (Soil: ${land.soil_type || 'Unknown'}, Crop: ${land.current_crop || 'Unknown'}). What would you like to know?` }
    ]);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userText = input.trim();
    const userMessage = { id: Date.now(), type: 'user', text: userText };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await api.post('/api/bot/chat', {
        message: userText,
        land_id: selectedLand?._id || null
      });

      if (response.data.success) {
        setMessages(prev => [...prev, { 
          id: Date.now(), 
          type: 'bot', 
          text: response.data.reply,
          simulated: response.data.simulated
        }]);
      } else {
        setMessages(prev => [...prev, { 
          id: Date.now(), 
          type: 'bot', 
          text: response.data.reply || "I'm sorry, I encountered an error connecting to the intelligence server. Please try again later." 
        }]);
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { 
        id: Date.now(), 
        type: 'bot', 
        text: error.response?.data?.reply || "I'm sorry, I encountered a network error while connecting to the intelligence server. Please try again later." 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col space-y-6 relative">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
             <Bot className="text-primary" size={32} /> Agri-Trek Contextual AI
          </h1>
          <p className="text-[#bbcabf] mt-1">Get hyper-personalized farming advice based on your exact land data.</p>
        </div>
        {selectedLand && (
          <div className="hidden md:flex items-center gap-2 bg-[#1b1c1e] px-4 py-2 rounded-xl border border-white/10">
            <Map className="text-primary" size={18} />
            <span className="text-sm text-[#bbcabf]">Active Context:</span>
            <span className="text-sm font-bold text-white">{selectedLand.title}</span>
          </div>
        )}
      </div>

      <div className="flex-1 bg-[#1b1c1e] border border-white/10 rounded-3xl overflow-hidden flex flex-col relative">
         <div className="absolute top-[-20%] left-[-10%] w-[300px] h-[300px] bg-primary/5 blur-[100px] rounded-full pointer-events-none"></div>

         {/* Chat Area */}
         <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 relative z-10 custom-scrollbar">
            {isFetchingLands ? (
              <div className="flex justify-center items-center h-full">
                <Loader2 className="animate-spin text-primary" size={32} />
              </div>
            ) : (
              <AnimatePresence>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`flex gap-3 md:gap-4 max-w-[85%] md:max-w-[70%] ${msg.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                      <div className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center shrink-0 border
                         ${msg.type === 'user' ? 'bg-[#0d0e10] border-white/20 text-white' : 'bg-primary/20 border-primary/30 text-primary'}`}
                      >
                        {msg.type === 'user' ? <User size={18} /> : <Bot size={18} />}
                      </div>
                      
                      <div className={`p-4 rounded-2xl ${
                        msg.type === 'user' 
                          ? 'bg-primary text-[#003824] rounded-tr-none font-medium' 
                          : 'bg-[#0d0e10] border border-white/10 text-white rounded-tl-none shadow-lg'
                      }`}>
                        {msg.isInitial && (
                           <div className="flex gap-2 mb-3">
                              <span className="px-2 py-1 bg-primary/20 text-primary text-xs font-bold rounded flex items-center gap-1 border border-primary/20"><Sparkles size={12}/> AI Powered</span>
                           </div>
                        )}
                        
                        <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                        
                        {/* Land Selection UI if multiple lands and no land selected yet */}
                        {msg.isInitial && lands.length > 1 && !selectedLand && (
                           <div className="mt-4 flex flex-col gap-2">
                              <p className="text-xs text-[#bbcabf] font-semibold uppercase mb-1">Select a land to set context:</p>
                              {lands.map(land => (
                                <button 
                                  key={land._id} 
                                  onClick={() => handleLandSelect(land)}
                                  className="text-left px-4 py-3 bg-[#1b1c1e] hover:bg-white/10 border border-white/10 rounded-xl transition-colors flex justify-between items-center group"
                                >
                                  <div>
                                    <p className="text-white font-bold text-sm">{land.title}</p>
                                    <p className="text-xs text-[#bbcabf] mt-0.5">{land.area_acres} Acres • {land.current_crop || 'No Crop'}</p>
                                  </div>
                                  <Map size={16} className="text-white/30 group-hover:text-primary transition-colors" />
                                </button>
                              ))}
                           </div>
                        )}

                        {/* Suggested Prompts if land is selected */}
                        {msg.isInitial && selectedLand && (
                           <div className="mt-4 flex flex-wrap gap-2">
                              <button onClick={() => setInput("What is the weather forecast and how will it affect my crop?")} className="px-3 py-1.5 bg-[#1b1c1e] border border-white/10 rounded-lg text-xs font-semibold text-[#bbcabf] hover:text-white hover:border-white/30 transition-colors flex items-center gap-1"><CloudRain size={14}/> Weather Impact</button>
                              <button onClick={() => setInput("Recommend fertilizers based on my soil type")} className="px-3 py-1.5 bg-[#1b1c1e] border border-white/10 rounded-lg text-xs font-semibold text-[#bbcabf] hover:text-white hover:border-white/30 transition-colors flex items-center gap-1"><Sprout size={14}/> Fertilizer Advice</button>
                           </div>
                        )}
                        
                        {/* Simulated indicator */}
                        {msg.simulated && (
                          <div className="mt-2 text-right">
                             <span className="text-[10px] text-white/30 italic">Simulated Context (No API Key)</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
            
            {isTyping && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                <div className="flex gap-4 max-w-[80%] flex-row">
                  <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/30 text-primary flex items-center justify-center shrink-0">
                    <Bot size={20} />
                  </div>
                  <div className="p-4 rounded-2xl bg-[#0d0e10] border border-white/10 rounded-tl-none flex items-center gap-2">
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
         </div>

         {/* Input Area */}
         <div className="p-4 bg-[#0d0e10] border-t border-white/10 relative z-10">
            <form onSubmit={handleSend} className="flex gap-3">
               <input 
                 type="text" 
                 value={input}
                 onChange={(e) => setInput(e.target.value)}
                 placeholder={selectedLand ? `Ask about ${selectedLand.title}...` : "Ask about crops, weather, or schemes..."} 
                 className="flex-1 bg-[#1b1c1e] border border-white/10 rounded-xl px-5 py-3.5 text-white focus:outline-none focus:border-primary/50 transition-colors"
                 disabled={isFetchingLands || (lands.length > 1 && !selectedLand)}
               />
               <button 
                 type="submit"
                 disabled={!input.trim() || isTyping || isFetchingLands || (lands.length > 1 && !selectedLand)}
                 className="bg-primary hover:bg-[#3ecb90] text-[#003824] px-6 rounded-xl font-bold flex items-center justify-center transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(78,222,163,0.3)]"
               >
                 <Send size={20} />
               </button>
            </form>
            {lands.length > 1 && !selectedLand && (
              <p className="text-xs text-yellow-500 mt-2 text-center absolute -top-6 left-0 right-0">Please select a land from the chat to begin.</p>
            )}
         </div>
      </div>
    </div>
  );
};

export default AgriBotPage;

