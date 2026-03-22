import React from "react";

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      onPageChange(page);
    }
  };

  // Build visible pages dynamically
  const getPages = () => {
    let pages = [];
    if (totalPages <= 5) {
      pages = Array.from({ length: totalPages }, (_, i) => i + 1);
    } else {
      if (currentPage <= 3) {
        pages = [1, 2, 3, 4, 5];
      } else if (currentPage >= totalPages - 2) {
        pages = [
          totalPages - 4,
          totalPages - 3,
          totalPages - 2,
          totalPages - 1,
          totalPages,
        ];
      } else {
        pages = [
          currentPage - 2,
          currentPage - 1,
          currentPage,
          currentPage + 1,
          currentPage + 2,
        ];
      }
    }
    return pages;
  };

  return (
    <div className="flex items-center w-full justify-center my-4 gap-2 text-sm">
      {/* Prev */}
      <button
        onClick={() => goToPage(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-2 py-1 bg-gray-200 rounded disabled:opacity-50"
      >
        &lt;
      </button>

      {/* First page + ellipsis */}
      {currentPage > 3 && totalPages > 5 && (
        <>
          <p
            onClick={() => goToPage(1)}
            className={`px-2 py-1 cursor-pointer rounded ${
              currentPage === 1 ? "bg-blue-500 text-white" : "bg-gray-100"
            }`}
          >
            1
          </p>
          <span>...</span>
        </>
      )}

      {/* Dynamic pages */}
      {getPages().map((page) => (
        <p
          key={page}
          onClick={() => goToPage(page)}
          className={`px-2 py-1 cursor-pointer rounded ${
            currentPage === page ? "bg-blue-500 text-white" : "bg-gray-100"
          }`}
        >
          {page}
        </p>
      ))}

      {/* Last page + ellipsis */}
      {currentPage < totalPages - 2 && totalPages > 5 && (
        <>
          <span>...</span>
          <p
            onClick={() => goToPage(totalPages)}
            className={`px-2 py-1 cursor-pointer rounded ${
              currentPage === totalPages
                ? "bg-blue-500 text-white"
                : "bg-gray-100"
            }`}
          >
            {totalPages}
          </p>
        </>
      )}

      {/* Next */}
      <button
        onClick={() => goToPage(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-2 py-1 bg-gray-200 rounded disabled:opacity-50"
      >
        &gt;
      </button>
    </div>
  );
};

export default Pagination;
