'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid'; // Add this package for session IDs
import { motion } from 'framer-motion'; // Import motion

interface Message {
  type: 'user' | 'bot';
  content: string;
}

const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [sessionId, setSessionId] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize session ID and welcome message
  useEffect(() => {
    // Create a session ID if one doesn't exist yet
    if (!sessionId) {
      const newSessionId = uuidv4();
      setSessionId(newSessionId);
      
      // Store in localStorage to maintain across page refreshes
      localStorage.setItem('chat_session_id', newSessionId);
    }

    // Set initial bot message when chat is opened
    if (isOpen && messages.length === 0) {
      setMessages([{ 
        type: 'bot', 
        content: "👋 Hello! I'm RetroHelper, your customer service assistant. How can I help you today? I can assist with product inquiries, shipping, returns, or any questions about retro gaming!" 
      }]);
    }
  }, [isOpen, messages.length, sessionId]);

  // Load session ID from localStorage on component mount
  useEffect(() => {
    const storedSessionId = localStorage.getItem('chat_session_id');
    if (storedSessionId) {
      setSessionId(storedSessionId);
    }
  }, []);

  // Scroll to bottom of chat when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const toggleChat = useCallback(() => setIsOpen(prev => !prev), []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => setInput(e.target.value), []);

  // Call the Gemini API endpoint
  const callGeminiApi = useCallback(async (message: string): Promise<string> => {
    // Get browser and device info for analytics
    const metadata = {
      userAgent: navigator.userAgent,
      language: navigator.language,
      windowWidth: window.innerWidth,
      windowHeight: window.innerHeight,
      url: window.location.href,
      referrer: document.referrer || undefined,
      timestamp: new Date().toISOString()
    };
    
    const response = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        message, 
        sessionId,
        metadata 
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to get response from our system');
    }

    const data = await response.json();
    return data.response;
  }, [sessionId]);

  const handleSubmit = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      setIsLoading(true);
      setMessages(prev => [...prev, { type: 'user', content: input }]);
      const userInput = input;
      setInput('');

      try {
        // Add typing indicator
        setMessages(prev => [...prev, { type: 'bot', content: '...' }]);
        
        const geminiResponse = await callGeminiApi(userInput);
        
        // Replace typing indicator with actual response
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages.pop(); // Remove typing indicator
          return [...newMessages, { type: 'bot', content: geminiResponse }];
        });
      } catch (error) {
        console.error('Error:', error);
        setMessages(prev => {
          const newMessages = [...prev];
          if (newMessages[newMessages.length - 1].content === '...') {
            newMessages.pop(); // Remove typing indicator
          }
          return [...newMessages, { type: 'bot', content: `Sorry, I encountered an error while processing your request. Please try again or email support@primedep.com for immediate assistance.` }];
        });
      } finally {
        setIsLoading(false);
      }
    }
  }, [input, isLoading, callGeminiApi]);

  // Pre-defined quick replies for common questions
  const quickReplies = [
    "How do I return an item?",
    "Do you ship internationally?",
    "What's your shipping policy?",
    "How can I track my order?",
  ];

  const sendQuickReply = useCallback((message: string) => {
    setInput(message);
  }, []);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center space-x-2">
      {/* Text label that appears when chat is closed */}
      {!isOpen && (
        <motion.span
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 10 }}
          transition={{ duration: 0.3 }}
          className="bg-indigo-600 text-white text-sm font-semibold px-3 py-2 rounded-md shadow-lg"
        >
          Chat with us
        </motion.span>
      )}

      {/* Chat widget container */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.2 }}
          className="bg-white shadow-lg rounded-lg w-80 sm:w-96 h-96 flex flex-col border border-indigo-200"
        >
          {/* Header */}
          <div className="bg-indigo-900 text-white p-3 rounded-t-lg flex justify-between items-center">
            <span className="font-semibold">RetroHelper</span>
            <button onClick={toggleChat} className="text-white hover:text-gray-300">&times;</button>
          </div>
          {/* Messages */}
          <div className="flex-grow overflow-y-auto p-3 bg-gray-50">
            {messages.map((message, index) => (
              <div key={index} className={`mb-2 p-2 rounded-lg max-w-[80%] ${
                message.type === 'user' 
                  ? 'bg-indigo-100 ml-auto' 
                  : message.content === '...' 
                    ? 'bg-gray-100 animate-pulse' 
                    : 'bg-white border border-gray-200 shadow-sm'
              }`}>
                {message.content}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          
          {/* Quick reply buttons */}
          {messages.length > 0 && (
            <div className="p-2 border-t border-gray-200 flex flex-wrap gap-1">
              {quickReplies.map((reply, index) => (
                <button
                  key={index}
                  onClick={() => sendQuickReply(reply)}
                  className="text-xs bg-gray-100 hover:bg-gray-200 rounded-full px-2 py-1 text-gray-700"
                >
                  {reply}
                </button>
              ))}
            </div>
          )}
          
          {/* Input form */}
          <form onSubmit={handleSubmit} className="p-3 border-t border-gray-200 bg-white rounded-b-lg">
            <div className="flex">
              <input
                type="text"
                value={input}
                onChange={handleInputChange}
                placeholder="Type your message..."
                disabled={isLoading}
                className="flex-grow border border-gray-300 rounded-l-lg p-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
              <button 
                type="submit" 
                disabled={isLoading} 
                className="bg-indigo-600 text-white px-4 rounded-r-lg hover:bg-indigo-700 transition duration-200 disabled:bg-indigo-300"
              >
                Send
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Chat toggle button */}
      <button 
        onClick={toggleChat} 
        className="bg-indigo-600 text-white w-14 h-14 rounded-full shadow-lg hover:bg-indigo-700 transition duration-200 flex items-center justify-center"
        aria-label={isOpen ? "Close chat" : "Open chat"}
      >
        {isOpen ? '×' : (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        )}
      </button>
    </div>
  );
};

export default ChatWidget;