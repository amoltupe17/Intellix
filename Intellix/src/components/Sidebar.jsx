import { assets } from '../assets/assets';
import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import moment from 'moment';
import toast from 'react-hot-toast';

const Sidebar = ({ isMenuOpen, setIsMenuOpen }) => {
  const {
    chats,
    setSelectedChat,
    theme,
    setTheme,
    user,
    navigate,
    createNewChat,
    axios,
    setChats,
    fetchUsersChats,
    setToken,
    token,
  } = useAppContext();

  const [search, setSearch] = useState('');

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    toast.success('Logged out successfully');
  };

  const deleteChat = async (e, chatId) => {
    e.stopPropagation();
    try {
      const confirmDelete = window.confirm('Are you sure you want to delete this chat?');
      if (!confirmDelete) return;
      const { data } = await axios.post(
        '/api/chat/delete',
        { chatId },
        { headers: { Authorization: token } }
      );
      if (data.success) {
        setChats(prev => prev.filter(chat => chat._id !== chatId));
        await fetchUsersChats();
        toast.success(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <>
      {/* Overlay for mobile */}
      {isMenuOpen && (
        <div
          onClick={() => setIsMenuOpen(false)}
          className="fixed inset-0 bg-black/30 z-40 md:hidden"
        />
      )}

      {/* Sidebar */}
      <div
        className={`flex flex-col h-screen min-w-72 p-5 transition-transform duration-500 z-50
        ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:static absolute top-0 left-0
        ${theme === 'dark' ? 'bg-[#1b1a23] border-r border-[#5e4a78]' : 'bg-white border-r border-gray-200'} 
        backdrop-blur-xl`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-3 mb-6">
          <img src={assets.logo} alt="Logo" className="w-10 h-10 rounded-xl" />
          <div>
            <h1
              className={`text-lg font-bold bg-clip-text text-transparent 
              ${theme === 'dark' ? 'bg-gradient-to-r from-purple-400 to-pink-500' : 'bg-gradient-to-r from-blue-500 to-purple-400'}`}
            >
              Intelli-X
            </h1>
            <p className={`text-xs font-medium ${theme === 'dark' ? 'text-purple-300' : 'text-blue-600'}`}>
              Intelligent AI Assistant
            </p>
          </div>
        </div>

        {/* New Chat Button */}
        <button
          onClick={createNewChat}
          className="flex justify-center items-center w-full py-2 mb-5 text-white bg-gradient-to-r from-purple-500 to-blue-500 text-sm font-medium rounded-lg shadow transition-all"
        >
          <span className="mr-2 text-xl">+</span> New Chat
        </button>

        {/* Search */}
        <div
          className={`flex items-center gap-2 p-3 mb-5 rounded-lg border
          ${theme === 'dark' ? 'border-[#5e4a78]' : 'border-gray-300'} bg-opacity-20`}
        >
          <img src={assets.search_icon} className="w-4 invert" alt="Search" />
          <input
            type="text"
            placeholder="Search conversations"
            className="w-full text-xs placeholder:text-gray-400 outline-none bg-transparent"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Chats */}
        {chats.length > 0 && <p className={`text-sm font-semibold mb-2 ${theme === 'dark' ? 'text-purple-200' : 'text-gray-700'}`}>Recent Chats</p>}
        <div className="flex-1 overflow-y-auto space-y-3">
          {chats
            .filter(chat =>
              chat.messages[0]
                ? chat.messages[0].content.toLowerCase().includes(search.toLowerCase())
                : chat.name.toLowerCase().includes(search.toLowerCase())
            )
            .map(chat => (
              <div
                key={chat._id}
                onClick={() => {
                  navigate('/');
                  setSelectedChat(chat);
                  setIsMenuOpen(false);
                }}
                className={`flex justify-between items-center p-2 px-4 rounded-lg cursor-pointer
                ${theme === 'dark' ? 'bg-[#2c2340]/40 hover:bg-[#3a2f5b]/60' : 'bg-gray-100 hover:bg-gray-200'}
                transition-colors group`}
              >
                <div className="truncate">
                  <p className="truncate text-sm font-medium">{chat.messages.length > 0 ? chat.messages[0].content.slice(0, 32) : chat.name}</p>
                  <p className={`text-xs ${theme === 'dark' ? 'text-gray-300' : 'text-gray-500'}`}>{moment(chat.updatedAt).fromNow()}</p>
                </div>
                <img
                  src={assets.bin_icon}
                  className="hidden group-hover:block w-4 cursor-pointer invert"
                  alt="Delete"
                  onClick={e => toast.promise(deleteChat(e, chat._id), { loading: 'Deleting...' })}
                />
              </div>
            ))}
        </div>

        {/* Community */}
        <div
          onClick={() => {
            navigate('/community');
            setIsMenuOpen(false);
          }}
          className="flex items-center gap-2 p-3 mt-4 rounded-lg border cursor-pointer transition-all
          ${theme === 'dark' ? 'border-[#5e4a78]' : 'border-gray-300'}"
        >
          <img src={assets.gallery_icon} className="w-4.5 invert" alt="Community" />
          <p className={`text-sm font-medium ${theme === 'dark' ? 'text-purple-200' : 'text-gray-700'}`}>Community Images</p>
        </div>

        {/* Credits */}
        <div
          onClick={() => {
            navigate('/credits');
            setIsMenuOpen(false);
          }}
          className="flex items-center gap-2 p-3 mt-3 rounded-lg border cursor-pointer transition-all
          ${theme === 'dark' ? 'border-[#5e4a78]' : 'border-gray-300'}"
        >
          <img src={assets.diamond_icon} className="w-4.5 invert" alt="Credits" />
          <div className="flex flex-col text-sm">
            <p className={`font-medium ${theme === 'dark' ? 'text-purple-200' : 'text-gray-700'}`}>Credits : {user?.credits}</p>
            <p className="text-xs text-gray-400">Purchase credits to use Intelli-X</p>
          </div>
        </div>

        {/* Dark Mode Toggle */}
        <div className="flex items-center justify-between gap-2 p-3 mt-4 rounded-lg border
          ${theme === 'dark' ? 'border-[#5e4a78]' : 'border-gray-300'}">
          <div className="flex items-center gap-2 text-sm font-medium">
            <img src={assets.theme_icon} className="w-4 invert" alt="Theme" />
            <p>Dark Mode</p>
          </div>
          <label className="relative inline-flex cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={theme === 'dark'}
              onChange={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            />
            <div className="w-9 h-5 bg-gray-400 rounded-full peer-checked:bg-purple-600 transition-all"></div>
            <span className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full transition-transform peer-checked:translate-x-4"></span>
          </label>
        </div>

        {/* User Section */}
        <div className="flex items-center gap-3 p-3 mt-4 border rounded-lg cursor-pointer group
          ${theme === 'dark' ? 'border-[#5e4a78]' : 'border-gray-300'}">
          <img src={assets.user_icon} className="w-7 rounded-full" alt="User" />
          <p className={`flex-1 text-sm truncate ${theme === 'dark' ? 'text-purple-200' : 'text-gray-700'}`}>{user ? user.name : 'Login your account'}</p>
          {user && (
            <img
              onClick={logout}
              src={assets.logout_icon}
              className="hidden group-hover:block w-5 cursor-pointer invert"
              alt="Logout"
            />
          )}
        </div>

        {/* Mobile Close Button */}
        <img
          onClick={() => setIsMenuOpen(false)}
          src={assets.close_icon}
          className="absolute top-3 right-3 w-5 h-5 cursor-pointer md:hidden invert"
          alt="Close"
        />
      </div>
    </>
  );
};

export default Sidebar;
