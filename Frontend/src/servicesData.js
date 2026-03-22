// import assets
import { Automotive, cleaning, construction, events, home, logistics, outdoors, personal, technician, tutors } from "../assets";

// import job data
import { softJobs, hardJobs } from "./jobsData";

// map category → image
const categoryImages = {
  "Automotive Services": Automotive,
  "Cleaning & Sanitation": cleaning,
  "Construction & Skilled Labour": construction,
  "Events & Entertainment": events,
  "Home Repairs & Maintenance": home,
  "Logistics & Delivery": logistics,
  "Outdoor & Environmental": outdoors,
  "Personal Grooming & Care": personal,
  "Tech & Appliance Services": technician,
  "Tutors & Support Services": tutors,
};

// rebuild service_slide from jobs
export const service_slide = [
  ...hardJobs.map(job => ({
    image: categoryImages[job.title] || "/placeholder.png",
    name: job.title,
    jobs: job.skills,
  })),
  ...softJobs.map(job => ({
    image: categoryImages[job.title] || "/placeholder.png",
    name: job.title,
    jobs: job.skills,
  })),
];
ss