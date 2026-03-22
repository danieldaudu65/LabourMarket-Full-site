import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Service from './pages/Service';
import Jobs_page from './pages/Jobs';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Verify from './pages/Verify';
import Setup from './pages/Setup';
import SelectSetup from './pages/SelectSetup';
import Profile from './pages/Profile';
import Cenima from './pages/Cenima';
import EachCaegory from './pages/EachCaegory';
import Artisan from './pages/Artisan';
import Subscription from './pages/Subscription';
import Artisan_Review from './pages/Artisan_Review';
import Favourites from './pages/Favourites';
import Post_job from './pages/Post_job';
import Select_Job_category from './pages/Select_Job_category';
import Select_Location from './pages/Select_Location';
import Settings from './pages/settings/Settings';
import Support from './pages/settings/Support';
import Change_password from './pages/settings/Change_password';
import Report from './pages/settings/Report';
import Single_Jober from './pages/Single_Jober';
import Favourite_artisan from './components/Favourite_Jobs';
import UserProfile from './pages/UserProfile';
import UserProfileEdit from './pages/UserProfileEdit';
import IndividualArtisan from './pages/IndividualArtisan';
import Rate from './pages/Rate';
import RatingService from './pages/RatingService';
import RatingJobs from './pages/settings/RatingJobs';
import MessagePage from './pages/MessagePage';
import MessageRoom from './pages/MessageRoom';
import UserSubscriptionPage from './pages/UserSubscriptionPage';
import SearchPage from './pages/SearchPage';
import MessagesLayout from './pages/MessagesLayout';
import Privacy from './pages/Privacy';
import DeleteAccount from './pages/DeleteAccount';
import GetVerified from './pages/GetVerified';
import UserAgreement from './pages/UserAgreement';
import LearnMore from './pages/LearnMore';
import Apeal from './pages/Apeal';

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Service />} />
          <Route path="/jobs" element={<Jobs_page />} />
          <Route path="/jobs/single-job" element={<Single_Jober />} />
          <Route path="/jobs/categories/:jobTitle" element={<EachCaegory />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy-policy" element={<Privacy />} />
          {/* <Route path="/user-agreement" element={<UserAgreement />} /> */}
          <Route path="/user-agreement" element={<UserAgreement />} />
          <Route path="/delete-account" element={<DeleteAccount />} />
          <Route path="/favorites" element={<Favourites />} />
          <Route path="/favorites-jobs" element={<Favourite_artisan />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/signup/verify" element={<Verify />} />
          <Route path="/signup/setup" element={<Setup />} />
          <Route path="/signup/setup/select" element={<SelectSetup />} />
          <Route path="/cinema" element={<Cenima />} />
          <Route path="/learn-more" element={<LearnMore />} />
          <Route path="/learn-more/appeal" element={<Apeal />} />
          {/* <Route path=":name" element={<EachCaegory />} /> */}

          {/* Protected Routes */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/settings"
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/settings/support"
            element={
              <ProtectedRoute>
                <Support />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/settings/change-password"
            element={
              <ProtectedRoute>
                <Change_password />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/settings/report"
            element={
              <ProtectedRoute>
                <Report />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/settings/rate"
            element={
              <ProtectedRoute>
                <Rate />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/settings/rate/job"
            element={
              <ProtectedRoute>
                <RatingJobs />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/settings/rate/service"
            element={
              <ProtectedRoute>
                <RatingService />
              </ProtectedRoute>
            }
          />

          <Route path="/search" element={<SearchPage />} />


          <Route path="/post-job" element={<ProtectedRoute><Post_job /></ProtectedRoute>} />
          <Route path="/post-job/select-category" element={<ProtectedRoute><Select_Job_category /></ProtectedRoute>} />
          <Route path="/post-job/select-location" element={<ProtectedRoute><Select_Location /></ProtectedRoute>} />

          <Route path="/user/profile" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
          <Route path="/user/profile/edit" element={<ProtectedRoute><UserProfileEdit /></ProtectedRoute>} />
          <Route path="/user/get-verified" element={<ProtectedRoute><GetVerified /></ProtectedRoute>} />
          <Route path="/artisan/profile/edit" element={<ProtectedRoute><Profile mode="edit" /></ProtectedRoute>} />

          <Route path="/artisan/profile" element={<ProtectedRoute><Artisan /></ProtectedRoute>} />
          <Route path="/artisan/profile/artisan" element={<ProtectedRoute><IndividualArtisan /></ProtectedRoute>} />
          <Route path="/artisan/review" element={<ProtectedRoute><Artisan_Review /></ProtectedRoute>} />

          <Route path="/message" element={<ProtectedRoute><MessagesLayout /></ProtectedRoute>}>
            <Route path=":conversationId" element={<MessageRoom />} />
          </Route>

          <Route
            path="/artisan/subscription"
            element={
              <ProtectedRoute>
                <Subscription />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/subsciption"
            element={
              <ProtectedRoute>
                <UserSubscriptionPage />
              </ProtectedRoute>
            }
          />

          {/* <Route path="/message" element={<ProtectedRoute><MessagePage /></ProtectedRoute>} />
          <Route path="/message/:conversationId" element={<ProtectedRoute><MessageRoom /></ProtectedRoute>} /> */}
        </Routes>
      </BrowserRouter>

      <Toaster position="top-center" reverseOrder={false} />
    </>
  );
}

export default App;