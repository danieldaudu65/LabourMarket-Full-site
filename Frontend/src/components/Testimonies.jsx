import React, { useEffect, useState } from 'react';
import Testimony from './Testimony';
import Pagination from './Pagination';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { apiRequest } from '../utils/api';
import { defaultimage } from '../assets';
import Loader from './Loader';

const Testimonies = () => {
  const [reviews, setReviews] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const reviewsPerPage = 6; // how many reviews per page

  const pathname = window.location.pathname;
  const navigate = useNavigate();
  const reviewpage = pathname.includes('/review');

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const targetId = user._id;

  const fetchReviews = async () => {
    if (!targetId) return;
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const { ok, data } = await apiRequest(
        '/user_review/view_reviews',
        'POST',
        { target_id: targetId },
        token
      );

      setLoading(false);

      if (ok && data.status === 'ok') {
        setReviews(data.reviews || []);
        setCount(data.reviews?.length || 0);
      } else {
        toast.error(data?.msg || 'Failed to fetch reviews');
      }
    } catch (err) {
      setLoading(false);
      toast.error('Something went wrong while fetching reviews');
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [targetId]);

  if (count === 0 && !loading) return null;

  // Determine reviews to display
  const indexOfLastReview = currentPage * reviewsPerPage;
  const indexOfFirstReview = indexOfLastReview - reviewsPerPage;
  const displayedReviews = reviewpage
    ? reviews.slice(indexOfFirstReview, indexOfLastReview)
    : reviews.slice(0, 6);

  const totalPages = Math.ceil(reviews.length / reviewsPerPage);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' }); // scroll up when page changes
  };

  return (
    <div className='border-t border-b pb-8 border-gray-200 mb-6'>
      <div className='flex justify-between p-4'>
        <p>Client Testimonials {reviewpage && `(${count})`}</p>
        {!reviewpage && count > 6 && (
          <p
            className='text-[#0C67CD] cursor-pointer'
            onClick={() => navigate('/artisan/review')}
          >
            View all
          </p>
        )}
      </div>

      {loading ? (
        <Loader />
      ) : (
        <div className='grid lg:grid-cols-3 md:grid-cols-2 gap-3'>
          {displayedReviews.map((review, idx) => (
            <Testimony
              key={idx}
              image={review.img_url || defaultimage}
              name={review.fullname || 'Anonymous'}
              text={review.review || ''}
              rating={review.rating || 0}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {reviewpage && totalPages > 1 && (
        <div className='flex justify-center mt-6'>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
};

export default Testimonies;
