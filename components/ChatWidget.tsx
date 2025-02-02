'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react';

interface Message {
  type: 'user' | 'bot';
  content: string;
}

const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([{ type: 'bot', content: "Hello! How can I assist you today?" }]);
    }
  }, [isOpen, messages.length]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const toggleChat = useCallback(() => setIsOpen(prev => !prev), []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => setInput(e.target.value), []);

  const callPerplexityApi = useCallback(async (message: string): Promise<string> => {
    const response = await fetch('/api/perplexity', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: message }] }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to get response from our system');
    }

    const data = await response.json();
    return data.response;
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      setIsLoading(true);
      setMessages(prev => [...prev, { type: 'user', content: input }]);
      const userInput = input;
      setInput('');

      try {
        const perplexityResponse = await callPerplexityApi(userInput);
        setMessages(prev => [...prev, { type: 'bot', content: perplexityResponse }]);
      } catch (error) {
        console.error('Error:', error);
        setMessages(prev => [...prev, { type: 'bot', content: `Sorry, I encountered an error while processing your request.` }]);
      } finally {
        setIsLoading(false);
      }
    }
  }, [input, isLoading, callPerplexityApi]);

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {isOpen && (
        <div className="bg-white shadow-lg rounded-lg w-80 h-96 flex flex-col border border-black">
          <div className="bg-black text-white p-3 rounded-t-lg">Chat with Us</div>
          <div className="flex-grow overflow-y-auto p-3">
            {messages.map((message, index) => (
              <div key={index} className={`mb-2 p-2 rounded-lg ${message.type === 'user' ? 'bg-gray-200 ml-auto' : 'bg-gray-100'}`}>
                {message.content}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <form onSubmit={handleSubmit} className="p-3 border-t border-black">
            <div className="flex">
              <input
                type="text"
                value={input}
                onChange={handleInputChange}
                placeholder="Type your message..."
                disabled={isLoading}
                className="flex-grow border border-black rounded-l-lg p-2 focus:outline-none focus:ring-2 focus:ring-gray-400"
              />
              <button type="submit" disabled={isLoading} className="bg-black text-white px-4 rounded-r-lg hover:bg-gray-800 transition duration-200">Send</button>
            </div>
          </form>
          <div className="text-xs text-gray-500 p-2 text-center">
            By using this chat, you agree to our <a href="/PrivacyNotice" target="_blank" rel="noopener noreferrer" className="text-black hover:underline">Privacy Policy</a> and <a href="/TermsOfUse" target="_blank" rel="noopener noreferrer" className="text-black hover:underline">Terms Of Use</a>.
          </div>
        </div>
      )}
      <button onClick={toggleChat} className="bg-black text-white w-12 h-12 rounded-full shadow-lg hover:bg-gray-800 transition duration-200 flex items-center justify-center text-2xl">
        {isOpen ? '×' : '?'}
      </button>
    </div>
  );
};

export default ChatWidget;