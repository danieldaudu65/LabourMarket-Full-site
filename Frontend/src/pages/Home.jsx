import React from 'react';
import Navbar from '../components/Navbar';
import Landing from '../components/Landing';
import HIWs from '../components/HIWs';
import Services from '../components/Services';
import Features from '../components/Features';
import ServiceInNeed from '../components/ServiceInNeed';
import Discover from '../components/Discover';
import Download from '../components/Download';
import Ready from '../components/Ready';
import Footer from '../components/Footer';
import FAQ from '../components/FAQ';

const Home = () => {
  return (
    <div>
      <Navbar/>
      <Landing />
      <HIWs />
      <Services />
      <Features />
      <ServiceInNeed />
      <Discover />
      <Download />
      <FAQ />
      <Ready />
      <Footer />
    </div>
  );
}

export default Home;
