import React, { useRef, useEffect, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { assets } from '../assets/assets';
import Message from './Message';
import toast from 'react-hot-toast';

const ChatBox = () => {
  const containerRef = useRef(null);
  const { selectedChat, theme, user, axios, token, setUser } = useAppContext();

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [mode, setMode] = useState('text');
  const [isPublished, setIsPublished] = useState(false);

  // Load messages when a chat is selected
  useEffect(() => {
    if (selectedChat) {
      setMessages(selectedChat.messages || []);
    }
  }, [selectedChat]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  // Handle sending message
  const onSubmit = async (e) => {
    try {
      e.preventDefault();
      if (!user) return toast.error('Login to send message');

      setLoading(true);
      const promptCopy = prompt;
      setPrompt('');

      // Add user message
      const userMessage = {
        role: 'user',
        content: prompt,
        timestamp: Date.now(),
        isImage: false,
      };
      setMessages((prev) => [...prev, userMessage]);

      // Call backend API
      const { data } = await axios.post(
        `/api/message/${mode}`,
        { chatId: selectedChat._id, prompt, isPublished },
        { headers: { Authorization: token } }
      );

      if (data.success) {
        const assistantReply = data.reply;

        // Initialize assistant message (empty)
        const assistantMessage = {
          role: 'assistant',
          content: '',
          timestamp: Date.now(),
          isImage: mode === 'image',
        };

        // Add empty assistant message first
        setMessages((prev) => [...prev, assistantMessage]);

        if (mode === 'image') {
          // Directly show image (no typing effect)
          setMessages((prev) => {
            const updated = [...prev];
            updated[updated.length - 1] = assistantReply;
            return updated;
          });
        } else {
          // Typing effect for text replies
          const words = assistantReply.content.split(' ');
          words.forEach((_, i) => {
            setTimeout(() => {
              setMessages((prev) => {
                const updated = [...prev];
                const lastMessage = { ...updated[updated.length - 1] };
                lastMessage.content = words.slice(0, i + 1).join(' ');
                updated[updated.length - 1] = lastMessage;
                return updated;
              });
            }, i * 60); // speed: 60ms per word
          });
        }

        // Decrease credits
        setUser((prev) => ({
          ...prev,
          credits: prev.credits - (mode === 'image' ? 2 : 1),
        }));
      } else {
        toast.error(data.message);
        setPrompt(promptCopy);
      }
    } catch (error) {
      toast.error(error.message);
      setPrompt(prompt);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between m-5 md:m-10 xl:mx-30 max-md:mt-14 2xl:pr-40">
      {/* Chat Messages */}
      <div ref={containerRef} className="flex-1 mb-5 overflow-y-scroll">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center gap-2 text-primary">
            <div className="flex items-center gap-2 px-3">
              {/* Logo Image */}
              <img
                src={assets.logo}
                alt="Logo"
                className="w-10 h-10 object-contain rounded-xl"
              />

              {/* Text Section */}
              <div>
                <h1 className="text-lg font-semibold  bg-gradient-to-r from-[#7a28ff] to-[#b892ff] bg-clip-text text-transparent">
                  Intelli-X
                </h1>
                <p className="text-sm text-[#7a28ff] dark:text-[#c4b5fd]">
                  Intelligent AI Assistant
                </p>
              </div>
            </div>
            <p className="mt-5 text-4xl sm:text-6xl text-center text-gray-400 dark:text-white">
              Ask me anything
            </p>
          </div>
        )}

        {messages.map((message, index) => (
          <Message key={index} message={message} />
        ))}

        {/* Three Dots Loading */}
        {loading && (
          <div className="loader flex items-center gap-1.5 mt-2">
            <div className="w-1.5 h-1.5 rounded-full bg-gray-500 dark:bg-white animate-bounce"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-gray-500 dark:bg-white animate-bounce delay-150"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-gray-500 dark:bg-white animate-bounce delay-300"></div>
          </div>
        )}
      </div>

      {/* Publish Checkbox (for image mode) */}
      {mode === 'image' && (
        <label className="inline-flex items-center gap-2 mb-3 text-sm mx-auto">
          <p className="text-xs">Publish Generated Image to Community</p>
          <input
            type="checkbox"
            className="cursor-pointer"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
          />
        </label>
      )}

      {/* Prompt Input */}
      <form
        onSubmit={onSubmit}
        className="bg-primary/20 dark:bg-[#583C79]/30 border border-primary dark:border-[#80609F]/30 rounded-full w-full max-w-2xl p-3 pl-4 mx-auto flex gap-4 items-center"
      >
        <select
          onChange={(e) => setMode(e.target.value)}
          value={mode}
          className="text-sm pl-3 pr-2 outline-none"
        >
          <option className="dark:bg-purple-900" value="text">
            Text
          </option>
          <option className="dark:bg-purple-900" value="image">
            Image
          </option>
        </select>

        <input
          onChange={(e) => setPrompt(e.target.value)}
          value={prompt}
          type="text"
          placeholder="Type your prompt here..."
          className="flex-1 w-full text-sm outline-none"
          required
        />

        <button disabled={loading}>
          <img
            src={loading ? assets.stop_icon : assets.send_icon}
            className="w-8 cursor-pointer"
            alt=""
          />
        </button>
      </form>
    </div>
  );
};

export default ChatBox;