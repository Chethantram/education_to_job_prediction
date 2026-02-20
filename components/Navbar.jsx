import React from 'react';

const Navbar = ({ user }) => {
  return (
    <header className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-8 py-4 sticky top-0 z-10 backdrop-blur-md bg-white/80 dark:bg-slate-900/80">
      <div className="flex items-center gap-2 text-slate-900 dark:text-white">
        <span className="text-xs font-bold uppercase tracking-widest text-primary">
          Workspace
        </span>
        <span className="material-symbols-outlined text-sm text-slate-400">
          chevron_right
        </span>
        <h2 className="text-sm font-bold">User Dashboard</h2>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center gap-2 border-r border-slate-200 dark:border-slate-800 pr-4">
          <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors relative">
            <span className="material-symbols-outlined text-xl">
              notifications
            </span>
            <span className="absolute top-2 right-2 size-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
          </button>

          <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors">
            <span className="material-symbols-outlined text-xl">
              settings
            </span>
          </button>
        </div>

        <div className="flex items-center gap-3 pl-2">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-sm font-bold text-slate-900 dark:text-white leading-none">
              {user?.name}
            </span>
            <span className="text-[10px] font-black uppercase text-primary mt-1">
              {user?.plan} Plan
            </span>
          </div>

          <div
            className="size-10 rounded-full bg-cover bg-center border-2 border-primary/20 shadow-sm"
            style={{ backgroundImage: `url(${user?.avatar})` }}
          />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
