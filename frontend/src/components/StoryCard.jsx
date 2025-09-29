import React from "react";

const StoryCard = ({ story }) => (
  <div className="w-20 h-20 bg-gray-700 rounded-full flex items-center justify-center text-2xl font-bold overflow-hidden">
    {story.image ? (
      <img
        src={story.image}
        alt="story"
        className="object-cover w-full h-full"
      />
    ) : (
      <span>{story.author?.username?.[0] || "S"}</span>
    )}
  </div>
);

export default StoryCard;
