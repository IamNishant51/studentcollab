import React from "react";

const VSCodeStatusbar = ({ children }) => (
  <div className="bg-[#161b22] text-[#8b949e] text-xs px-4 py-1 flex items-center justify-between w-full border-t border-[#30363d] font-mono h-7">
    <div className="flex items-center gap-4">
      <span>Ln 1, Col 1</span>
      <span>Spaces: 2</span>
      <span>UTF-8</span>
      <span>LF</span>
      <span>{children}</span>
    </div>
    <span className="font-bold text-[#58a6ff]">VS Code Online</span>
  </div>
);

export default VSCodeStatusbar;
