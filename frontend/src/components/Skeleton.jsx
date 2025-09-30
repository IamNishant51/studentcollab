import React from "react";

const Skeleton = ({ className = "" }) => (
  <div className={`animate-pulse bg-[#23272f] ${className}`}></div>
);

export default Skeleton;
