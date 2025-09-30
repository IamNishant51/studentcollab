import React, { useRef, useState } from "react";
import { FileIcon, defaultStyles } from "react-file-icon";

const getFileIcon = (name, isFolder) => {
  const iconProps = { style: { width: 16, height: 16 } };
  if (isFolder) {
    return (
      <FileIcon extension="folder" {...defaultStyles.folder} {...iconProps} />
    );
  }
  const ext = name.split(".").pop();
  return (
    <FileIcon extension={ext} {...(defaultStyles[ext] || {})} {...iconProps} />
  );
};

const FileNode = ({
  node,
  onSelect,
  onAddFile,
  onAddFolder,
  onDeleteFile,
  onRenameFile,
  level = 0,
  activeId,
}) => {
  const [expanded, setExpanded] = useState(true);
  const [contextMenu, setContextMenu] = useState(null); // {x, y}
  const nodeRef = useRef();
  const isFolder = node.type === "folder";
  const isActive = node.id === activeId;

  // Context menu handlers
  const handleContextMenu = (e) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY });
    document.addEventListener("click", handleCloseMenu);
  };
  const handleCloseMenu = () => {
    setContextMenu(null);
    document.removeEventListener("click", handleCloseMenu);
  };

  const handleRename = () => {
    setContextMenu(null);
    onRenameFile && onRenameFile(node);
  };
  const handleDelete = () => {
    setContextMenu(null);
    onDeleteFile && onDeleteFile(node);
  };

  return (
    <div className={level === 0 ? "" : "ml-3"} ref={nodeRef}>
      <div
        className={
              `flex items-center gap-1 px-1 py-0.5 rounded cursor-pointer group ` +
          (isActive
            ? "bg-[#21262d]"
            : isFolder
            ? "hover:bg-[#26292f]"
            : "hover:bg-[#23272e]")
        }
        style={{ fontWeight: isFolder ? 600 : 400 }}
        onContextMenu={!isFolder ? handleContextMenu : undefined}
      >
        {isFolder && (
          <span
            onClick={() => setExpanded((e) => !e)}
            className="select-none text-xs mr-1"
          >
            {expanded ? "▼" : "▶"}
          </span>
        )}
        <span
          onClick={() => !isFolder && onSelect(node)}
          className={
            !isFolder ? "group-hover:underline group-hover:text-[#4fc1ff]" : ""
          }
        >
          <span
            className="mr-1 align-middle inline-block"
            style={{ width: 18 }}
          >
            {getFileIcon(node.name, isFolder)}
          </span>
          {node.name}
        </span>
        {isFolder && (
          <>
            {/* VS Code style: small file and folder icons, no emoji, minimal spacing */}
            <button
              className="ml-1 p-0.5 rounded hover:bg-[#21262d] flex items-center"
              title="New File"
              style={{ lineHeight: 0, width: 20, height: 20 }}
              onClick={(e) => {
                e.stopPropagation();
                onAddFile(node);
              }}
            >
              {/* File icon (VS Code style) */}
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect
                  x="3"
                  y="3"
                  width="10"
                  height="10"
                  rx="2"
                  fill="#4FC3F7"
                />
                <rect x="5" y="7" width="6" height="2" rx="1" fill="#fff" />
              </svg>
            </button>
            <button
              className="ml-1 p-0.5 rounded hover:bg-[#21262d] flex items-center"
              title="New Folder"
              style={{ lineHeight: 0, width: 20, height: 20 }}
              onClick={(e) => {
                e.stopPropagation();
                onAddFolder(node);
              }}
            >
              {/* Folder icon (VS Code style, correct size) */}
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect
                  x="2"
                  y="5"
                  width="12"
                  height="7"
                  rx="1.5"
                  fill="#FFD700"
                />
                <rect x="2" y="4" width="5" height="2" rx="1" fill="#FFE066" />
              </svg>
            </button>
          </>
        )}
      </div>
      {/* Context menu for file nodes */}
      {contextMenu && (
        <div
          className="fixed z-50 bg-[#23272e] border border-[#30363d] rounded shadow-lg text-xs text-[#c9d1d9]"
          style={{ top: contextMenu.y, left: contextMenu.x, minWidth: 110 }}
        >
          <div
            className="px-3 py-2 hover:bg-[#30363d] cursor-pointer"
            onClick={handleRename}
          >
            Rename
          </div>
          <div
            className="px-3 py-2 hover:bg-[#30363d] cursor-pointer text-red-400"
            onClick={handleDelete}
          >
            Delete
          </div>
        </div>
      )}
      {expanded && node.children && (
        <div>
          {node.children.map((child) => (
            <FileNode
              key={child.id}
              node={child}
              onSelect={onSelect}
              onAddFile={onAddFile}
              onAddFolder={onAddFolder}
              onDeleteFile={onDeleteFile}
              onRenameFile={onRenameFile}
              level={level + 1}
              activeId={activeId}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FileNode;
