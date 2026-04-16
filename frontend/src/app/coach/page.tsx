"use client";
import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function CoachPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Xin chào! Tôi là trợ lý dinh dưỡng NutriHealth. Hôm nay tôi có thể giúp gì cho bạn?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => endRef.current?.scrollIntoView({ behavior: 'smooth' });

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSubmit = async (text: string) => {
    if (!text.trim()) return;
    const newMsg: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, newMsg]);
    setInput('');
    setLoading(true);

    try {
      await new Promise(res => setTimeout(res, 800));
      const resMsg: Message = { role: 'assistant', content: 'Dựa trên mục tiêu của bạn, tôi khuyên bạn nên ăn thêm rau xanh và uống đủ nước mỗi ngày.' };
      setMessages(prev => [...prev, resMsg]);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    "Tôi nên ăn gì tối nay?",
    "Phân tích bữa ăn hôm nay",
    "Tôi đang thiếu chất gì?"
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] max-w-4xl mx-auto w-full bg-white rounded-lg border overflow-hidden">
      <div className="p-4 border-b bg-green-50 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-green-700">AI Nutrition Coach</h1>
          <p className="text-sm text-green-600">Trực tuyến</p>
        </div>
        <Bot className="text-green-600 w-8 h-8" />
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 max-w-[80%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-green-600' : 'bg-white border'}`}>
              {msg.role === 'user' ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-green-600" />}
            </div>
            <div className={`p-3 rounded-lg ${msg.role === 'user' ? 'bg-green-600 text-white rounded-tr-none' : 'bg-white border text-gray-800 rounded-tl-none'}`}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3 max-w-[80%] mr-auto">
            <div className="w-8 h-8 rounded-full bg-white border flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5 text-green-600" />
            </div>
            <div className="p-3 bg-white border rounded-lg rounded-tl-none flex items-center gap-1">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="p-4 bg-white border-t flex flex-col gap-3">
        <div className="flex gap-2 overflow-x-auto pb-1 hidden md:flex">
          {quickPrompts.map(prompt => (
            <button 
              key={prompt}
              onClick={() => handleSubmit(prompt)}
              className="whitespace-nowrap px-3 py-1 bg-green-50 text-green-600 text-sm rounded-full border border-green-100 hover:bg-green-100 transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input 
            type="text"
            className="flex-1 border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="Nhập tin nhắn..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit(input)}
          />
          <button 
            onClick={() => handleSubmit(input)}
            disabled={!input.trim() || loading}
            className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white w-12 rounded-lg flex items-center justify-center transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
