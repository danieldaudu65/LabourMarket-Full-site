import { image } from "framer-motion/client";
import { Automotive, cleaning, s3, s4, s5, s6, s7, s8, construction, events, f1, f2, home, j1, logistics, outdoors, personal, s1, s2, technician, tutors, j2, automotiveimage1, t1, starter, connect, elite } from "./assets";
import { automotive, cloud, content, cyber, data, digitalMarket, game, projectManage, repairs, softwareDev } from "./assets/Service";



export const favourites = [{
    image: s1,
    name: "Tony Blaze",
    text: "Expert Barber for adults and kids. Home Service also available.",
    number: "08123456789",
    amount: "15k",
    like: "(87)",
    star: "4.8"
},
{
    image: s2,
    name: "Lisa Clicks",
    text: "I’ll cover all your photos and videos for your events.",
    number: "07099887766",
    amount: "140k",
    like: "(298)",
    star: "4.2"
},
{
    image: s3,
    name: "Dev Kenny",
    text: "In need of clean and responsive website? Then hit me up.",
    number: "09012344321",
    amount: "200k",
    like: "(520)",
    star: "4.9"
},
{
    image: s4,
    name: "Baker Ella",
    text: "I bake any kind of pastries from cakes to chin chin..",
    number: "08033445566",
    amount: "100k",
    like: "(150)",
    star: "4.5"
}
]

export const subsription_options = [
    {
        color: "#EEF6FF",
        type: "Starter",
        image: starter,
        what_can_do: [

            "Basic job post",
            "20 Chat & Call Token per month ( 5per week )",

        ],
        what_cant_do: [

            "No featured or urgent job postings",
            "Cannot add/view social media profiles",
            "Cannot boost or feature your profile",
            "Cannot Verify your account"
        ],
        plans: [
            {
                id: "starter_weekly",
                label: "₦500 Weekly",
                duration: 7,
                calls_count: 5,
                message_count: 5,
                color: "#153155",
                featured_profile_count: 0,
                amount: 500,
            },
            {
                id: "starter_monthly",
                label: "₦1,500 Monthly",
                duration: 30,
                calls_count: 20,
                message_count: 20,
                color: "#153155",

                featured_profile_count: 0,
                amount: 1500,
            },
            {
                id: "starter_yearly",
                label: "₦15,000 Yearly",
                duration: 365,
                calls_count: 260,
                color: "#153155",

                message_count: 260,
                featured_profile_count: 0,
                amount: 15000,
            },
        ],
    },
    {
        color: "#E7FFDDE0",
        type: "Connect",
        image: connect,
        what_can_do: [
            "Basic job post",
            "35 Chat & Call Token per month (8 per week)",
            "Add/View 1 social media profile of Artisans",
            "Boost or Feature your profile for 7days/month"
        ],
        what_cant_do: [
            "No featured or urgent job postings",
            "Cannot Verify your account"
        ],
        plans: [
            {
                id: "connect_weekly",
                label: "₦800 Weekly",
                duration: 7,
                calls_count: 8,
                message_count: 8,
                color: "#086740",
                featured_profile_count: 7,
                amount: 800,
            },
            {
                id: "connect_monthly",
                label: "₦3,000 Monthly",
                duration: 30,
                calls_count: 35,
                color: "#086740",

                message_count: 35,
                featured_profile_count: 7,
                amount: 3000,
            },
            {
                id: "connect_yearly",
                label: "₦30,000 Yearly",
                duration: 365,
                calls_count: 416,
                color: "#086740",

                message_count: 416,
                featured_profile_count: 7,
                amount: 30000,
            },
        ],
    },
    {
        color: "#F9F0DEB2",
        type: "Elite",
        image: elite,
        what_can_do: [
            "Featured Job Posting for 7 days/month",
            "Unlimited Chat & Call Token per month",
            "Add/View all social media profiles of Artisans",
            "Add Video showcase of works",
            "Boost or Feature your profile for 14 days/month",
            "Verify your account & get verified badge"
        ],
        plans: [
            {
                id: "elite_weekly",
                label: "₦1,500 Weekly",
                duration: 7,
                calls_count: -1,
                message_count: -1,
                color: "#D89D1D",
                featured_profile_count: 14,
                amount: 1500,
            },
            {
                id: "elite_monthly",
                label: "₦5,000 Monthly",
                duration: 30,
                calls_count: -1,
                color: "#D89D1D",
                message_count: -1,
                featured_profile_count: 14,
                amount: 5000,
            },
            {
                id: "elite_yearly",
                label: "₦50,000 Yearly",
                duration: 365,
                calls_count: -1,
                color: "#D89D1D",
                message_count: -1,
                featured_profile_count: 14,
                amount: 50000,
            },
        ],
    },
];



export const testimonials = [{
    image: t1,
    name: "Tina Adedayo",
    text: 'Absolutely stunning photos! The shots captured every moment perfectly. ',

},
{
    image: t1,
    name: "Tina Adedayo",
    text: 'Absolutely stunning photos! The shots captured every moment perfectly. '

},
{
    image: t1,
    name: "Tina Adedayo",
    text: 'Absolutely stunning photos! The shots captured every moment perfectly. '

},
]

export const motive = [{

    image: automotiveimage1,
    name: "Tony Blaze",
    text: "Expert Barber for adults and kids. Home Service also available.",
    number: "08123456789",
    amount: "15k",
    like: "(87)",
    star: "4.8"

},
{

    image: automotiveimage1,
    name: "Tony Blaze",
    text: "Expert Barber for adults and kids. Home Service also available.",
    number: "08123456789",
    amount: "15k",
    like: "(87)",
    star: "4.8"

},
{

    image: automotiveimage1,
    name: "Tony Blaze",
    text: "Expert Barber for adults and kids. Home Service also available.",
    number: "08123456789",
    amount: "15k",
    like: "(87)",
    star: "4.8"

},
{

    image: automotiveimage1,
    name: "Tony Blaze",
    text: "Expert Barber for adults and kids. Home Service also available.",
    number: "08123456789",
    amount: "15k",
    like: "(87)",
    star: "4.8"

},
{

    image: automotiveimage1,
    name: "Tony Blaze",
    text: "Expert Barber for adults and kids. Home Service also available.",
    number: "08123456789",
    amount: "15k",
    like: "(87)",
    star: "4.8"

},
{

    image: automotiveimage1,
    name: "Tony Blaze",
    text: "Expert Barber for adults and kids. Home Service also available.",
    number: "08123456789",
    amount: "15k",
    like: "(87)",
    star: "4.8"

},
{

    image: automotiveimage1,
    name: "Tony Blaze",
    text: "Expert Barber for adults and kids. Home Service also available.",
    number: "08123456789",
    amount: "15k",
    like: "(87)",
    star: "4.8"

},
{

    image: automotiveimage1,
    name: "Tony Blaze",
    text: "Expert Barber for adults and kids. Home Service also available.",
    number: "08123456789",
    amount: "15k",
    like: "(87)",
    star: "4.8"

},
]

export const service_slide = [
    {
        image: softwareDev,
        name: "Software Development",
        type: "soft",
        jobs: [
            "Frontend Web Development",
            "Backend Development",
            "Fullstack Web Development",
            "Fullstack Product Designer",
            "Mobile App Developer",
        ],
    },
    {
        image: softwareDev,
        name: "Visual, Graphic & Product Design",
        type: "soft",
        jobs: [
            "Logo & Brand Design",
            "Poster & Print Design",
            "UI Design",
            "UX Design",
            "UI/UX Design",
        ],
    },
    {
        image: digitalMarket,
        name: "Digital Marketing",
        type: "soft",
        jobs: [
            "Search Engine Optimization (SEO)",
            "Social Media Management",
            "Email Marketing",
            "Content Marketing",
            "Paid Ads (Google Ads, Facebook Ads)",
            "Analytics & Reporting (Google Analytics, Meta Insights)",
        ],
    },
    {
        image: data,
        name: "Data & Analytics",
        type: "soft",
        jobs: [
            "Data Analysis (Excel, Power BI, Tableau)",
            "Data Visualization",
            "Data Cleaning & Transformation",
            "SQL Querying",
            "Python for Data Analysis (pandas, numpy)",
            "Statistical Analysis",
        ],
    },
    {
        image: cyber,
        name: "Cybersecurity",
        type: "soft",
        jobs: [
            "Network Security",
            "Threat Detection & Response",
            "Ethical Hacking / Penetration Testing",
            "Endpoint Security",
            "Security Information and Event Management (SIEM)",
            "Identity & Access Management",
            "Cybersecurity Compliance (GDPR, NDPR)",
        ],
    },
    {
        image: cloud,
        name: "Cloud & DevOps",
        type: "soft",
        jobs: [
            "Cloud Platforms (AWS, Azure, Google Cloud)",
            "Infrastructure as Code (Terraform, Ansible)",
            "CI/CD Pipelines",
            "Containerization (Docker)",
            "Monitoring & Logging (Prometheus, Grafana)",
            "Cloud Security",
        ],
    },
    {
        image: game,
        name: "Game Development",
        type: "soft",
        jobs: [
            "Game Design",
            "Unity Game Developer",
            "Unreal Engine Game Developer",
            "2D/3D Asset Creation",
            "C# or C++ Programming",
            "Animation & Rigging",
            "Multiplayer Game Architecture",
        ],
    },
    {
        image: projectManage,
        name: "Project/Product Management",
        type: "soft",
        jobs: [
            "Agile & Scrum Methodologies",
            "Product Roadmapping",
            "Feature Prioritization",
            "Market Research",
            "Stakeholder Management",
            "User Story Writing",
        ],
    },
    {
        image: content,
        name: "Content Creation & Digital Media",
        type: "soft",
        jobs: [
            "Video Editing (Premiere Pro, Final Cut Pro)",
            "Motion Graphics (After Effects)",
            "Podcast Production",
            "YouTube Channel Management",
            "Blogging & Copywriting",
            "Livestream Production",
        ],
    },
    {
        image: repairs,
        name: "Home Repairs & Maintenance",
        type: "hard",
        jobs: [
            "Plumbers",
            "Electricians",
            "Carpenters",
            "Painters",
            "Handymen",
            "Tilers",
            "Masons / Bricklayers",
            "Roofers",
            "Welders",
            "Glaziers (glass repair & installation)",
            "Locksmiths",
            "Ceiling Installers (POP/gypsum)",
            "Air conditioner technicians",
            "Pest control specialists",
        ],
    },
    {
        image: cleaning,
        name: "Cleaning & Sanitation",
        type: "hard",
        jobs: [
            "House cleaners",
            "Laundry & dry cleaning services",
            "Waste disposal services",
            "Septic tank cleaners",
            "Car wash services",
            "Fumigation experts",
        ],
    },
    {
        image: personal,
        name: "Personal Grooming & Care",
        type: "hard",
        jobs: [
            "Barbers",
            "Hairdressers / Hairstylists",
            "Makeup artists",
            "Nail technicians",
            "Masseuses / Massage therapists",
            "Spa & skincare specialists",
            "Tattoo artists",
        ],
    },
    {
        image: Automotive,
        name: "Automotive Services",
        type: "hard",
        jobs: [
            "Mechanics",
            "Auto electricians",
            "Car spray painters",
            "Panel beaters",
            "Tow truck operators",
            "Vehicle inspection & diagnostics",
            "Mobile tire repair / vulcanizers",
        ],
    },
    {
        image: logistics,
        name: "Logistics & Delivery",
        type: "hard",
        jobs: [
            "Movers / Packers",
            "Furniture assemblers",
            "Local delivery riders",
            "Dispatch riders",
            "Haulage services",
        ],
    },
    {
        image: construction,
        name: "Construction & Skilled Labour",
        type: "hard",
        jobs: [
            "Bricklayers",
            "Site supervisors",
            "Plasterers",
            "Scaffolders",
            "Quantity surveyors",
            "Heavy equipment operators",
            "Borehole drillers",
            "Surveyors",
            "Civil engineers (for consultancy)",
        ],
    },
    {
        image: outdoors,
        name: "Outdoor & Environmental",
        type: "hard",
        jobs: [
            "Gardeners",
            "Landscapers",
            "Pool maintenance",
            "Gate/fence installers",
            "Pest/fumigation control",
            "Interlocking paving installers",
        ],
    },
    {
        image: technician,
        name: "Tech & Appliance Services",
        type: "hard",
        jobs: [
            "CCTV installers",
            "Solar panel technicians",
            "Generator repairers",
            "Inverter installers",
            "Satellite TV installers",
            "Phone repair technicians",
            "Computer repairers",
            "Home theater / sound system installers",
        ],
    },
    {
        image: events,
        name: "Events & Entertainment",
        type: "hard",
        jobs: [
            "DJs",
            "MCs",
            "Event planners",
            "Decorators",
            "Sound engineers",
            "Photographers / Videographers",
            "Caterers",
            "Rentals (chairs, canopies, etc.)",
        ],
    },
    {
        image: tutors,
        name: "Tutors & Support Services",
        type: "hard",
        jobs: [
            "Home lesson teachers",
            "Music instructors",
            "Driving instructors",
            "Fitness trainers / Personal trainers",
            "Language tutors",
        ],
    },
];




export const features = [{
    image: f1,
    name: "Sean John",
    text: "Expert Barber for adults and kids. Home Service also available.",
    number: "234",
    amount: "20k",
},
{
    image: f2,
    name: "Prince Chatte",
    text: "In need of clean and responsive website? Then hit me up.",
    number: "234",
    amount: "160k",
},
{
    image: f2,
    name: "Prince Chatte",
    text: "In need of clean and responsive website? Then hit me up.",
    number: "234",
    amount: "160k",
},
{
    image: f2,
    name: "Prince Chatte",
    text: "In need of clean and responsive website? Then hit me up.",
    number: "234",
    amount: "160k",
},
]

export const services_need = [{
    image: s1,
    name: "Tony Blaze",
    text: "Expert Barber for adults and kids. Home Service also available.",
    number: "08123456789",
    amount: "15k",
    like: "(87)",
    star: "4.8"
},
{
    image: s2,
    name: "Lisa Clicks",
    text: "I’ll cover all your photos and videos for your events.",
    number: "07099887766",
    amount: "140k",
    like: "(298)",
    star: "4.2"
},
{
    image: s3,
    name: "Dev Kenny",
    text: "In need of clean and responsive website? Then hit me up.",
    number: "09012344321",
    amount: "200k",
    like: "(520)",
    star: "4.9"
},
{
    image: s4,
    name: "Baker Ella",
    text: "I bake any kind of pastries from cakes to chin chin..",
    number: "08033445566",
    amount: "100k",
    like: "(150)",
    star: "4.5"
},
{
    image: s5,
    name: "Zara Events",
    text: "Trust me to plan all your events.",
    number: "09123456780",
    amount: "250k",
    like: "(350)",
    star: "4.7"
},
{
    image: s6,
    name: "Solar Drew",
    text: "I deal in all kinds of solar and inverter installations.",
    number: "07044556677",
    amount: "300k",
    like: "(412)",
    star: "4.6"
},
{
    image: s7,
    name: "Code Dera",
    text: "In need of a Cross platform Mobile App Developer. I got you covered.",
    number: "08011223344",
    amount: "280k",
    like: "(380)",
    star: "4.8"
},
{
    image: s8,
    name: "FixIt Jude",
    text: "I fix all Kitchen & Bathroom plumbing issues. .",
    number: "08111223344",
    amount: "95k",
    like: "(205)",
    star: "4.3"
},
]


export const available_jobs = [{
    name: "Glory Bright",
    desciption: 'I need a skilled Frontend Web Developer to help translate UI screens....read more',
    location: "Benin city, Edo",
    date: "11/04/25",
    time: " 9:15pm",
    image: j2,
    is_urgent: true,
    title: "Manicure & Pedicure Expert Needed"
},
{
    name: "Glory Bright",
    desciption: 'I need a skilled Frontend Web Developer to help translate UI screens....read more',
    location: "Benin city, Edo",
    date: "11/04/25",
    time: " 9:15pm",
    image: j1,
    is_urgent: true,
    title: "Manicure & Pedicure Expert Needed"
},
{
    name: "Glory Bright",
    desciption: 'I need a skilled Frontend Web Developer to help translate UI screens....read more',
    location: "Benin city, Edo",
    date: "11/04/25",
    time: " 9:15pm",
    image: j2,
    is_urgent: true,
    title: "Manicure & Pedicure Expert Needed"
},
{
    name: "Glory Bright",
    desciption: 'I need a skilled Frontend Web Developer to help translate UI screens....read more',
    location: "Benin city, Edo",
    date: "11/04/25",
    time: " 9:15pm",
    image: j1,
    is_urgent: true,
    title: "Manicure & Pedicure Expert Needed"
},
{
    name: "Glory Bright",
    desciption: 'I need a skilled Frontend Web Developer to help translate UI screens....read more',
    location: "Benin city, Edo",
    date: "11/04/25",
    time: " 9:15pm",
    image: j2,
    is_urgent: true,
    title: "Manicure & Pedicure Expert Needed"
},
{
    name: "Glory Bright",
    desciption: 'I need a skilled Frontend Web Developer to help translate UI screens....read more',
    location: "Benin city, Edo",
    date: "11/04/25",
    time: " 9:15pm",
    image: j1,
    is_urgent: true,
    title: "Manicure & Pedicure Expert Needed"
},
{
    name: "Glory Bright",
    desciption: 'I need a skilled Frontend Web Developer to help translate UI screens....read more',
    location: "Benin city, Edo",
    date: "11/04/25",
    time: " 9:15pm",
    image: j1,
    is_urgent: true,
    title: "Manicure & Pedicure Expert Needed"
},
{
    name: "Glory Bright",
    desciption: 'I need a skilled Frontend Web Developer to help translate UI screens....read more',
    location: "Benin city, Edo",
    date: "11/04/25",
    time: " 9:15pm",
    image: j1,
    is_urgent: true,
    title: "Manicure & Pedicure Expert Needed"
},
{
    name: "Glory Bright",
    desciption: 'I need a skilled Frontend Web Developer to help translate UI screens....read more',
    location: "Benin city, Edo",
    date: "11/04/25",
    time: " 9:15pm",
    image: j2,
    is_urgent: true,
    title: "Manicure & Pedicure Expert Needed"
},
{
    name: "Glory Bright",
    desciption: 'I need a skilled Frontend Web Developer to help translate UI screens....read more',
    location: "Benin city, Edo",
    date: "11/04/25",
    time: " 9:15pm",
    image: j1,
    is_urgent: true,
    title: "Manicure & Pedicure Expert Needed"
},
{
    name: "Glory Bright",
    desciption: 'I need a skilled Frontend Web Developer to help translate UI screens....read more',
    location: "Benin city, Edo",
    date: "11/04/25",
    time: " 9:15pm",
    image: j2,
    is_urgent: true,
    title: "Manicure & Pedicure Expert Needed"
},
{
    name: "Glory Bright",
    desciption: 'I need a skilled Frontend Web Developer to help translate UI screens....read more',
    location: "Benin city, Edo",
    date: "11/04/25",
    time: " 9:15pm",
    image: j1,
    is_urgent: true,
    title: "Manicure & Pedicure Expert Needed"
},
]



export const softJobs = [
    {
        title: 'Software Development',
        skills: [
            'Frontend Web Development',
            'Backend Development',
            'Fullstack Web Development',
            'Fullstack Product Designer',
            'Mobile App Developer'
        ]
    },
    {
        title: 'Visual, Graphic & Product Design',
        skills: [
            'Logo & Brand Design',
            'Poster & Print Design',
            'UI Design',
            'UX Design',
            'UI/UX Design'
        ]
    },
    {
        title: 'Digital Marketing',
        skills: [
            'Search Engine Optimization (SEO)',
            'Social Media Management',
            'Email Marketing',
            'Content Marketing',
            'Paid Ads (Google Ads, Facebook Ads)',
            'Analytics & Reporting (Google Analytics, Meta Insights)'
        ]
    },
    {
        title: 'Data & Analytics',
        skills: [
            'Data Analysis (Excel, Power BI, Tableau)',
            'Data Visualization',
            'Data Cleaning & Transformation',
            'SQL Querying',
            'Python for Data Analysis (pandas, numpy)',
            'Statistical Analysis'
        ]
    },
    {
        title: 'Cybersecurity',
        skills: [
            'Network Security',
            'Threat Detection & Response',
            'Ethical Hacking / Penetration Testing',
            'Endpoint Security',
            'Security Information and Event Management (SIEM)',
            'Identity & Access Management',
            'Cybersecurity Compliance (GDPR, NDPR)'
        ]
    },
    {
        title: 'Cloud & DevOps',
        skills: [
            'Cloud Platforms (AWS, Azure, Google Cloud)',
            'Infrastructure as Code (Terraform, Ansible)',
            'CI/CD Pipelines',
            'Containerization (Docker)',
            'Monitoring & Logging (Prometheus, Grafana)',
            'Cloud Security'
        ]
    },
    {
        title: 'Game Development',
        skills: [
            'Game Design',
            'Unity Game Developer',
            'Unreal Engine Game Developer',
            '2D/3D Asset Creation',
            'C# or C++ Programming',
            'Animation & Rigging',
            'Multiplayer Game Architecture'
        ]
    },
    {
        title: 'Project/Product Management',
        skills: [
            'Agile & Scrum Methodologies',
            'Product Roadmapping',
            'Feature Prioritization',
            'Market Research',
            'Stakeholder Management',
            'User Story Writing'
        ]
    },
    {
        title: 'Content Creation & Digital Media',
        skills: [
            'Video Editing (Premiere Pro, Final Cut Pro)',
            'Motion Graphics (After Effects)',
            'Podcast Production',
            'YouTube Channel Management',
            'Blogging & Copywriting',
            'Livestream Production'
        ]
    }
];

export const hardJobs = [
    {
        title: 'Home Repairs & Maintenance',
        skills: [
            'Plumbers',
            'Electricians',
            'Carpenters',
            'Painters',
            'Handymen',
            'Tilers',
            'Masons / Bricklayers',
            'Roofers',
            'Welders',
            'Glaziers (glass repair & installation)',
            'Locksmiths',
            'Ceiling Installers (POP/gypsum)',
            'Air conditioner technicians',
            'Pest control specialists'
        ]
    },
    {
        title: 'Cleaning & Sanitation',
        skills: [
            'House cleaners',
            'Laundry & dry cleaning services',
            'Waste disposal services',
            'Septic tank cleaners',
            'Car wash services',
            'Fumigation experts'
        ]
    },
    {
        title: 'Personal Grooming & Care',
        skills: [
            'Barbers',
            'Hairdressers / Hairstylists',
            'Makeup artists',
            'Nail technicians',
            'Masseuses / Massage therapists',
            'Spa & skincare specialists',
            'Tattoo artists'
        ]
    },
    {
        title: 'Automotive Services',
        skills: [
            'Mechanics',
            'Auto electricians',
            'Car spray painters',
            'Panel beaters',
            'Tow truck operators',
            'Vehicle inspection & diagnostics',
            'Mobile tire repair / vulcanizers'
        ]
    },
    {
        title: 'Logistics & Delivery',
        skills: [
            'Movers / Packers',
            'Furniture assemblers',
            'Local delivery riders',
            'Dispatch riders',
            'Haulage services'
        ]
    },
    {
        title: 'Construction & Skilled Labour',
        skills: [
            'Bricklayers',
            'Site supervisors',
            'Plasterers',
            'Scaffolders',
            'Quantity surveyors',
            'Heavy equipment operators',
            'Borehole drillers',
            'Surveyors',
            'Civil engineers (for consultancy)'
        ]
    },
    {
        title: 'Outdoor & Environmental',
        skills: [
            'Gardeners',
            'Landscapers',
            'Pool maintenance',
            'Gate/fence installers',
            'Pest/fumigation control',
            'Interlocking paving installers'
        ]
    },
    {
        title: 'Tech & Appliance Services',
        skills: [
            'CCTV installers',
            'Solar panel technicians',
            'Generator repairers',
            'Inverter installers',
            'Satellite TV installers',
            'Phone repair technicians',
            'Computer repairers',
            'Home theater / sound system installers'
        ]
    },
    {
        title: 'Events & Entertainment',
        skills: [
            'DJs',
            'MCs',
            'Event planners',
            'Decorators',
            'Sound engineers',
            'Photographers / Videographers',
            'Caterers',
            'Rentals (chairs, canopies, etc.)'
        ]
    },
    {
        title: 'Tutors & Support Services',
        skills: [
            'Home lesson teachers',
            'Music instructors',
            'Driving instructors',
            'Fitness trainers / Personal trainers',
            'Language tutors'
        ]
    }
];
