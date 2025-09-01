
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="text-center">
      <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
        Plex File Renamer <span className="text-yellow-400">AI</span>
      </h1>
      <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">
        Automatically generate Plex-friendly names for your movies and TV shows. Powered by Gemini.
      </p>
    </header>
  );
};
