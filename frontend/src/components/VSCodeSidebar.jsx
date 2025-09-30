const iconClass =
  "w-6 h-6 mb-2 text-[#8b949e] hover:text-white transition-colors duration-150 cursor-pointer";

const VSCodeSidebar = ({ children }) => (
  <div className="bg-[#24292f] w-14 flex flex-col items-center py-2 border-r border-[#30363d] h-full select-none">
    <div className="flex flex-col items-center mt-2">
      {/* Explorer */}
      <svg
        title="Explorer"
        className={iconClass}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
      </svg>
      {/* Search */}
      <svg
        title="Search"
        className={iconClass}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <circle cx="11" cy="11" r="7" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
      {/* Source Control */}
      <svg
        title="Source Control"
        className={iconClass}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <circle cx="6" cy="6" r="3" />
        <circle cx="18" cy="18" r="3" />
        <path d="M6 9v6a3 3 0 003 3h6" />
      </svg>
      {/* Run & Debug */}
      <svg
        title="Run & Debug"
        className={iconClass}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <polygon points="5 3 19 12 5 21 5 3" />
      </svg>
      {/* Extensions */}
      <svg
        title="Extensions"
        className={iconClass}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <rect x="8" y="8" width="8" height="8" rx="2" />
        <path d="M3 3l18 18" />
      </svg>
    </div>
    <div className="flex-1" />
    {children}
  </div>
);

export default VSCodeSidebar;
