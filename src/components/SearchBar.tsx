import React from "react";

interface Props {
  value: string;
  onChange: (v: string) => void;
}

const SearchBar: React.FC<Props> = ({ value, onChange }) => {
  return (
    <div className="w-full sm:w-80">
      <label className="relative block">
        <span className="sr-only">Search movies</span>
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-400">
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
            <path fillRule="evenodd" d="M8.5 3a5.5 5.5 0 104.39 9.39l3.61 3.61 1.06-1.06-3.61-3.61A5.5 5.5 0 008.5 3zM4 8.5a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0z" clipRule="evenodd" />
          </svg>
        </span>
        <input
          className="block w-full rounded-full border border-white/15 bg-slate-950/60 py-3 pl-10 pr-4 text-sm text-white placeholder-gray-400 shadow-inner outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-500/40"
          placeholder="Search movies, actor, or keyword"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    </div>
  );
};

export default SearchBar;
