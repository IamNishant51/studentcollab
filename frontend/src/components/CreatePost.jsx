import React, { useState } from "react";
import { toast } from "react-toastify";

const CreatePost = ({ onPost, loading }) => {
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [codeSnippet, setCodeSnippet] = useState("");

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImage(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  };

  const handleRemoveImage = () => {
    setImage(null);
    setPreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content && !image && !codeSnippet) {
      toast.error("Post cannot be empty");
      return;
    }
    const formData = new FormData();
    formData.append("content", content);
    if (image) formData.append("image", image);
    if (codeSnippet) formData.append("codeSnippet", codeSnippet);
    try {
      await onPost(formData, () => {
        setContent("");
        setImage(null);
        setPreview(null);
        setCodeSnippet("");
      });
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to post. Try again.";
      toast.error(msg);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#23272f] border border-[#30363d] shadow-xl rounded-2xl p-8 mb-10 w-full max-w-2xl mx-auto flex flex-col gap-5"
    >
      <div className="flex items-start gap-4">
        <textarea
          className="flex-1 p-4 rounded-xl bg-[#181c24] text-white resize-none text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[60px] border border-[#23272f] placeholder-gray-400 transition"
          rows={3}
          placeholder="Share something... (text, image, or code)"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <label className="cursor-pointer flex flex-col items-center justify-center bg-[#181c24] hover:bg-[#23272f] text-blue-400 rounded-xl px-4 py-3 transition-colors border border-[#23272f] ml-2 shadow-sm">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-7 h-7"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 16.5V7.5A2.25 2.25 0 015.25 5.25h13.5A2.25 2.25 0 0121 7.5v9a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 16.5z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 16.5l5.25-5.25a2.25 2.25 0 013.18 0l5.32 5.32"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M14.25 10.75a1.25 1.25 0 11-2.5 0 1.25 1.25 0 012.5 0z"
            />
          </svg>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
          />
          <span className="text-xs mt-1">Image</span>
        </label>
      </div>
      {preview && (
        <div className="relative w-fit mx-auto mb-2">
          <img
            src={preview}
            alt="preview"
            className="max-h-56 rounded-xl border border-[#30363d] shadow"
          />
          <button
            type="button"
            onClick={handleRemoveImage}
            className="absolute top-2 right-2 bg-black bg-opacity-60 hover:bg-opacity-90 text-white rounded-full p-1 shadow-lg"
            title="Remove image"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      )}
      <textarea
        className="w-full p-4 rounded-xl bg-[#181c24] text-green-300 font-mono resize-none text-base focus:outline-none focus:ring-2 focus:ring-green-500 border border-[#23272f] placeholder-gray-400 transition"
        rows={2}
        placeholder="Optional: Paste code snippet (markdown supported)"
        value={codeSnippet}
        onChange={(e) => setCodeSnippet(e.target.value)}
      />
      <button
        type="submit"
        className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-bold py-3 rounded-xl mt-2 shadow-lg transition-all disabled:opacity-60 flex items-center justify-center gap-2"
        disabled={loading}
      >
        {loading ? (
          <svg
            className="animate-spin h-5 w-5 text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v8z"
            ></path>
          </svg>
        ) : (
          "Post"
        )}
      </button>
    </form>
  );
};

export default CreatePost;
