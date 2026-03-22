import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Footer from '../components/Footer';
import SimilarAritsan from '../components/SimilarAritsan';
import Navbar from '../components/Navbar';
import Testimonies from '../components/Testimonies';
import Galary from '../components/Galary';
import ArtisanProfile from '../components/ArtisanProfile';
import Artisan_Description from '../components/Artisan_Description';
import { apiRequest } from '../utils/api';
import LoadingSlider from '../components/LoadingSlider';
// import { apiRequest } from '../utils/api'; // adjust path if different

const IndividualArtisan = () => {
  const location = useLocation();
  const { artisan_id } = location.state || {}; 
  const [artisan, setArtisan] = useState(null);

  useEffect(() => {
    const fetchArtisan = async () => {
      try {
        const token = localStorage.getItem("token");
        const { ok, data } = await apiRequest(
          "/user_artisan/view_artisan",
          "POST",
          { artisan_id },
          token
        );

        if (ok && data.status === "ok") {
            console.log(data);
            
          setArtisan(data.artisan);
          localStorage.setItem("artisan", JSON.stringify(data.artisan));
        } else {
          console.error("Error fetching artisan:", data.message || data);
        }
      } catch (err) {
        console.error("Fetch artisan failed:", err);
      }
    };

    if (artisan_id) {
      fetchArtisan();
    } else {
      const saved = localStorage.getItem("artisan");
      if (saved) setArtisan(JSON.parse(saved));
    }
  }, [artisan_id]);

  if (!artisan) return <p><LoadingSlider /></p>;

  return (
    <div>
      <Navbar />
      <ArtisanProfile artisan={artisan} />
      <Artisan_Description artisan={artisan} />
      <Galary artisan={artisan} />
      <Testimonies artisan={artisan} />
      <SimilarAritsan artisan={artisan} />
      <Footer />
    </div>
  );
};

export default IndividualArtisan;
