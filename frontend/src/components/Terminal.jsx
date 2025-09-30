import React, { useEffect, useRef } from "react";

const Terminal = ({ output }) => {
  const terminalRef = useRef();
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [output]);
  return (
    <div
      ref={terminalRef}
      className="bg-[#0d1117] text-[#58a6ff] font-mono px-3 py-2 h-40 overflow-y-auto text-xs border-t border-[#21262d]"
      style={{
        minHeight: 120,
        fontFamily:
          'Fira Mono, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
      }}
    >
      {output || <span className="text-[#8b949e]">$</span>}
    </div>
  );
};

export default Terminal;
