import React from 'react';

const Categories = ({ selectedCategory, setSelectedCategory, handleJobClick }) => {
  if (!selectedCategory) return null;

  return (
    <div className="fixed inset-0 bg-opacity-50 flex items-center justify-center z-[9999]">
      <div className="bg-white rounded-lg shadow-xl w-96 max-h-[80vh] overflow-y-auto p-6 relative">
        {/* Close button */}
        <button
          onClick={() => setSelectedCategory(null)}
          className="absolute top-2 right-2 text-gray-600 hover:text-black"
        >
          ✕
        </button>

        {/* Category title */}
        <h2 className="text-lg font-semibold mb-4">
          {selectedCategory.name}
        </h2>

        {/* Jobs list */}
        <div className="space-y-2">
          {selectedCategory.jobs.map((job, jIndex) => (
            <p
              key={jIndex}
              onClick={() => handleJobClick(job)}
              className="cursor-pointer text-sm p-2 rounded hover:bg-blue-100"
            >
              {job}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Categories;
