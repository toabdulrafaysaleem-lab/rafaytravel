// Travel Trip - Core Data File (travelData)

const HOTEL_IMAGE_SETS = {
  metropolitan: {
    mainSet: [
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=80"
    ],
    room: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80",
    washroom: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80",
    corridor: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80",
    pool: "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=800&q=80",
    lobby: "https://images.unsplash.com/photo-1498503182468-3b51cbb6cb24?auto=format&fit=crop&w=800&q=80",
    dining: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=800&q=80"
  },
  tropical: {
    mainSet: [
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582610116397-edb318620f90?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1573052905904-34ad8c27f0cc?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1601701119533-fde4354c1c0a?auto=format&fit=crop&w=1200&q=80"
    ],
    room: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80",
    washroom: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=800&q=80",
    corridor: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80",
    pool: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80",
    lobby: "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=800&q=80",
    dining: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80"
  },
  modern: {
    mainSet: [
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1455587734955-081b22074882?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518733057094-95b53143d2a7?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1496417263034-38ec4f0b665a?auto=format&fit=crop&w=1200&q=80"
    ],
    room: "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=800&q=80",
    washroom: "https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=800&q=80",
    corridor: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
    pool: "https://images.unsplash.com/photo-1568495248636-6432b97bd949?auto=format&fit=crop&w=800&q=80",
    lobby: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80",
    dining: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=80"
  }
};

const COUNTRIES_SOURCE = [
  {
    id: "germany",
    name: "Germany",
    flag: "🇩🇪",
    weatherCity: "Berlin", weatherLat: 52.52, weatherLng: 13.405,
    image: "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=1600&q=80",
    famousPlace: "Neuschwanstein Castle",
    morePlaces: [{ name: "Brandenburg Gate, Berlin", image: "https://upload.wikimedia.org/wikipedia/commons/3/3b/Brandenburg_Gate_-_Brandenburger_Tor_-_Berlin_-_Germany_-_02.jpg" }, { name: "Cologne Cathedral", image: "https://upload.wikimedia.org/wikipedia/commons/4/41/Cologne_Cathedral_(St._Peter).jpg" }],
    famousPlaceImage: "https://images.unsplash.com/photo-1508849789987-4e5333c12b78?auto=format&fit=crop&w=800&q=80",
    category: "study",
    isRecommendedStudy: true, // Best study country
    hotelTheme: "metropolitan",
    phoneCode: "+49",
    colleges: [
      { name: "Technical University of Munich (TUM)", fee: "€0 (Public / Zero Tuition)", rating: "4.9", city: "Munich" },
      { name: "Ludwig Maximilian University Munich (LMU)", fee: "€0 (Public / Zero Tuition)", rating: "4.8", city: "Munich" },
      { name: "Heidelberg University", fee: "€0 (Public / Zero Tuition)", rating: "4.8", city: "Heidelberg" },
      { name: "Humboldt University of Berlin", fee: "€0 (Public / Zero Tuition)", rating: "4.7", city: "Berlin" }
    ],
    studentPackage: {
      price: "1,200",
      duration: "Per Semester Support",
      perks: [
        "Zero Tuition Fee Assistance",
        "Block Account Setup & Funding Guide",
        "Student Accommodation Booking Guarantee",
        "Part-Time Work Permit Counseling",
        "German Language Basic Course Access"
      ]
    },
    familyPackage: {
      price: "2,450",
      duration: "8 Days / 7 Nights",
      perks: [
        "Premium Family Suite in Munich & Berlin",
        "Private Guided Tour of Neuschwanstein Castle",
        "Schengen Visa Processing Assistance",
        "Daily Inter-city Bullet Train Transfers",
        "Breakfast & Dinners Included"
      ]
    },
    friendsPackage: {
      price: "1,850",
      duration: "7 Days / 6 Nights",
      perks: [
        "Boutique Stays near Berlin Nightlife Hubs",
        "Unlimited Train Travel Pass for the Group",
        "Munich Oktoberfest / Beer Garden Guided Crawl",
        "Black Forest Hiking & Adventure Pass",
        "Free Airport Transfers"
      ]
    }
  },
  {
    id: "switzerland",
    name: "Switzerland",
    flag: "🇨🇭",
    weatherCity: "Lucerne", weatherLat: 47.0502, weatherLng: 8.3093,
    image: "https://deih43ym53wif.cloudfront.net/zermatt-matterhorn-switzerland-shutterstock_1298208013_44fea015e5.jpeg",
    famousPlace: "Matterhorn Peak Zermatt",
    morePlaces: [{ name: "Chapel Bridge, Lucerne", image: "https://upload.wikimedia.org/wikipedia/commons/9/9f/Chapel_Bridge_(Kapellbrücke),_Lucerne,_Switzerland_02.jpg" }, { name: "Château de Chillon, Lake Geneva", image: "https://upload.wikimedia.org/wikipedia/commons/0/02/Castle_of_Chillon.JPG" }],
    famousPlaceImage: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=800&q=80",
    category: "leisure",
    hotelTheme: "metropolitan",
    phoneCode: "+41",
    colleges: [
      { name: "ETH Zurich", fee: "CHF 1,500 / Yr", rating: "4.9", city: "Zurich" },
      { name: "EPFL", fee: "CHF 1,600 / Yr", rating: "4.8", city: "Lausanne" },
      { name: "University of Zurich", fee: "CHF 2,000 / Yr", rating: "4.6", city: "Zurich" },
      { name: "University of Geneva", fee: "CHF 1,000 / Yr", rating: "4.5", city: "Geneva" }
    ],
    studentPackage: {
      price: "2,100",
      duration: "Semester Plan",
      perks: [
        "Swiss Student Visa Direct Sponsorship",
        "High-Standard Dormitory Placement",
        "Public Transport Annual Pass (Half-Fare)",
        "Monthly Cost-of-Living Budget Planner",
        "Academic Counseling & Career Guidance"
      ]
    },
    familyPackage: {
      price: "3,800",
      duration: "9 Days / 8 Nights",
      perks: [
        "Ultra-Luxury Alpine Chalet Stays",
        "Swiss Travel Pass (First Class Train)",
        "Mount Titlis Cable Car Scenic Tickets",
        "Private Swiss Chocolate Making Workshop",
        "Dedicated English-speaking Driver Guide"
      ]
    },
    friendsPackage: {
      price: "2,900",
      duration: "7 Days / 6 Nights",
      perks: [
        "Interlaken Adventure Sports Combo (Skydive/Rafting)",
        "Group Cabin in Grindelwald with Hot Tub",
        "Lucerne Lake Luxury Cruise ticket",
        "Schengen Group Visa Guidance",
        "Daily Swiss Cheese Fondue Dinner"
      ]
    },
    honeymoonPackage: {
      price: "3,400",
      duration: "6 Days / 5 Nights",
      perks: [
        "Romantic Alpine Suite with Mountain View",
        "Private Sunset Gondola Ride over Lake Lucerne",
        "Candlelight Dinner in a Glacier-view Restaurant",
        "Couples Spa & Wellness Session",
        "Complimentary Champagne & Room Decoration"
      ]
    }
  },
  {
    id: "japan",
    name: "Japan",
    flag: "🇯🇵",
    weatherCity: "Tokyo", weatherLat: 35.6762, weatherLng: 139.6503,
    image: "https://i0.wp.com/theotherpaths.com/wp-content/uploads/2024/12/chureido-pagoda_cover.jpg?fit=1100%2C733&ssl=1",
    famousPlace: "Chureito Pagoda & Mt Fuji",
    morePlaces: [{ name: "Fushimi Inari Shrine, Kyoto", image: "https://upload.wikimedia.org/wikipedia/commons/d/da/Inscriptions_on_torii,_Fushimi_Inari_shrine,_Kyoto.jpg" }, { name: "Senso-ji Temple, Tokyo", image: "https://upload.wikimedia.org/wikipedia/commons/4/42/Sensoji_Temple_(Asakusa,_Tokyo,_Japan)_2023-07-02.jpg" }],
    famousPlaceImage: "https://images.unsplash.com/photo-1542051841857-5f90071e7989?auto=format&fit=crop&w=800&q=80",
    category: "leisure",
    hotelTheme: "modern",
    phoneCode: "+81",
    colleges: [
      { name: "University of Tokyo", fee: "¥535,800 / Yr", rating: "4.9", city: "Tokyo" },
      { name: "Kyoto University", fee: "¥535,800 / Yr", rating: "4.8", city: "Kyoto" },
      { name: "Tokyo Institute of Technology", fee: "¥635,800 / Yr", rating: "4.7", city: "Tokyo" },
      { name: "Osaka University", fee: "¥535,800 / Yr", rating: "4.6", city: "Osaka" }
    ],
    studentPackage: {
      price: "1,550",
      duration: "Academic Intake",
      perks: [
        "MEXT Scholarship Application Support",
        "Shared Student House Booking in Tokyo",
        "Part-Time Job Matching (28 hours/week)",
        "Suica Transit Card with initial balance",
        "Japanese Culture & Manners Orientation"
      ]
    },
    familyPackage: {
      price: "3,200",
      duration: "10 Days / 9 Nights",
      perks: [
        "5-Star Ryokan (Traditional Stay) with Onsen",
        "Tokyo Disneyland & DisneySea Family Passes",
        "Kyoto Bullet Train tickets (Green Car)",
        "Sushi Making Experience with Master Chef",
        "Luggage Forwarding Service between Hotels"
      ]
    },
    friendsPackage: {
      price: "2,400",
      duration: "8 Days / 7 Nights",
      perks: [
        "Akihabara Gaming & Anime Tour Passes",
        "Shibuya Crossing View Lounge Booking",
        "Universal Studios Japan Super Nintendo World VIP Access",
        "Pocket Wi-Fi Device (Unlimited Data) for the Group",
        "Karaoke Suite Private Rental (Food & Drinks included)"
      ]
    }
  },
  {
    id: "canada",
    name: "Canada",
    flag: "🇨🇦",
    weatherCity: "Toronto", weatherLat: 43.6532, weatherLng: -79.3832,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQlTFtLP_OlyUyBb1iTosQmXOZD6EFtLLku8A&s",
    famousPlace: "Lake Louise Banff",
    morePlaces: [{ name: "Niagara Falls", image: "https://upload.wikimedia.org/wikipedia/commons/4/4a/Niagara_Falls_001.JPG" }, { name: "CN Tower, Toronto", image: "https://upload.wikimedia.org/wikipedia/commons/c/ca/CN_Tower,_Toronto,_Canada9.jpg" }],
    famousPlaceImage: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQlTFtLP_OlyUyBb1iTosQmXOZD6EFtLLku8A&s",
    category: "study",
    hotelTheme: "metropolitan",
    phoneCode: "+1",
    colleges: [
      { name: "University of Toronto", fee: "$25,000 / Yr", rating: "4.9", city: "Toronto" },
      { name: "University of British Columbia (UBC)", fee: "$23,000 / Yr", rating: "4.8", city: "Vancouver" },
      { name: "McGill University", fee: "$21,000 / Yr", rating: "4.8", city: "Montreal" },
      { name: "University of Waterloo", fee: "$28,000 / Yr", rating: "4.7", city: "Waterloo" }
    ],
    studentPackage: {
      price: "1,800",
      duration: "Study Permit Prep",
      perks: [
        "SDS Visa Category Processing Support",
        "GIC Account Opening Assistance",
        "Co-Op Internship Placement Guidance",
        "First-Year Student Residency Reservation",
        "Post-Graduation Work Permit (PGWP) Advisory"
      ]
    },
    familyPackage: {
      price: "2,900",
      duration: "9 Days / 8 Nights",
      perks: [
        "Premium Stays in Toronto, Montreal & Quebec City",
        "Niagara Falls Premium Boat Cruise Access",
        "Canadian Rockies Guided Family Road Trip",
        "Airport Chauffeured Pickups and drop-offs",
        "Complimentary City Attraction Passes"
      ]
    },
    friendsPackage: {
      price: "2,150",
      duration: "8 Days / 7 Nights",
      perks: [
        "Vancouver Island Cabin Retreat Booking",
        "Whistler Mountain Gondola & Hike Passes",
        "Banff National Park Kayak Rentals",
        "SUV Rental with Unlimited Mileage & Insurance",
        "National Parks Discovery Pass (Group Entry)"
      ]
    }
  },
  {
    id: "unitedkingdom",
    name: "United Kingdom",
    flag: "🇬🇧",
    weatherCity: "London", weatherLat: 51.5074, weatherLng: -0.1278,
    image: "https://res.cloudinary.com/dtljonz0f/image/upload/c_fill,ar_3:2,w_3840,g_auto/f_auto/q_auto/v1/tower_bridge_non-editorial_lkjzih?_a=BAVAZGDY0",
    famousPlace: "Tower Bridge London",
    morePlaces: [{ name: "Big Ben & Houses of Parliament", image: "https://upload.wikimedia.org/wikipedia/commons/6/64/Big_Ben,_the_Houses_of_Parliament_and_Westminster_Abbey_-_geograph.org.uk_-_16534.jpg" }, { name: "Stonehenge", image: "https://upload.wikimedia.org/wikipedia/commons/d/da/Stonehenge_back_wide.jpg" }],
    famousPlaceImage: "https://res.cloudinary.com/dtljonz0f/image/upload/c_fill,ar_3:2,w_3840,g_auto/f_auto/q_auto/v1/tower_bridge_non-editorial_lkjzih?_a=BAVAZGDY0",
    category: "study",
    hotelTheme: "metropolitan",
    phoneCode: "+44",
    colleges: [
      { name: "University of Oxford", fee: "£32,000 / Yr", rating: "5.0", city: "Oxford" },
      { name: "University of Cambridge", fee: "£31,000 / Yr", rating: "4.9", city: "Cambridge" },
      { name: "Imperial College London", fee: "£35,000 / Yr", rating: "4.8", city: "London" },
      { name: "University College London (UCL)", fee: "£28,000 / Yr", rating: "4.7", city: "London" }
    ],
    studentPackage: {
      price: "1,950",
      duration: "Intake Counseling",
      perks: [
        "CAS Letter & Visa Application Assistance",
        "NHS Health Surcharge Navigation Help",
        "Student Accommodation near campus search",
        "CV Editing for UK Part-time Job market",
        "Oyster Transport Card (Student discount loaded)"
      ]
    },
    familyPackage: {
      price: "3,100",
      duration: "8 Days / 7 Nights",
      perks: [
        "Luxury London City Center Flat Stay",
        "London Eye VIP Capsules & Tower of London Tour",
        "Scenic Train to Edinburgh with Castle Pass",
        "Classic English Afternoon Tea Experience",
        "Private VIP Mercedes Transfer Service"
      ]
    },
    friendsPackage: {
      price: "2,350",
      duration: "7 Days / 6 Nights",
      perks: [
        "Harry Potter Studios Tour Behind-the-Scenes Ticket",
        "Football Match Tickets (Premier League)",
        "Historic Pub Crawl Tour in London Soho",
        "Stonehenge & Bath Scenic Explorer Trip",
        "Unlimited Oyster Zone 1-4 Group Card"
      ]
    }
  },
  {
    id: "unitedstates",
    name: "United States",
    flag: "🇺🇸",
    weatherCity: "New York", weatherLat: 40.7128, weatherLng: -74.006,
    image: "https://assets.cityexperiences.com/wp-content/uploads/2022/04/statue-hero-image.jpg",
    famousPlace: "Statue of Liberty NY",
    morePlaces: [{ name: "Grand Canyon", image: "https://upload.wikimedia.org/wikipedia/commons/1/11/Grand_Canyon_National_Park-Arizona1511.JPG" }, { name: "Golden Gate Bridge, San Francisco", image: "https://upload.wikimedia.org/wikipedia/commons/b/bf/Golden_Gate_Bridge_as_seen_from_Battery_East.jpg" }],
    famousPlaceImage: "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=800&q=80",
    category: "study",
    hotelTheme: "modern",
    phoneCode: "+1",
    colleges: [
      { name: "Harvard University", fee: "$55,000 / Yr", rating: "5.0", city: "Cambridge, MA" },
      { name: "Stanford University", fee: "$56,000 / Yr", rating: "5.0", city: "Stanford, CA" },
      { name: "Massachusetts Institute of Technology (MIT)", fee: "$57,000 / Yr", rating: "5.0", city: "Cambridge, MA" },
      { name: "University of California, Berkeley", fee: "$44,000 / Yr", rating: "4.9", city: "Berkeley, CA" }
    ],
    studentPackage: {
      price: "2,200",
      duration: "F1 Visa Service",
      perks: [
        "I-20 Form Issuance Assistance",
        "F-1 Visa Interview Prep with Expert Coaches",
        "Campus Housing Placement Assistance",
        "OPT (Optional Practical Training) Guidance",
        "SIM Card Setup & Bank Account opening helper"
      ]
    },
    familyPackage: {
      price: "3,600",
      duration: "10 Days / 9 Nights",
      perks: [
        "Luxury Suite near Central Park, NYC & Disney Orlando",
        "Helicopter Flight over New York Skyline",
        "Disney World Orlando Magic Kingdom FastPasses",
        "All Domestic Flights (NY to Florida) Included",
        "Premium Rental Car SUV included"
      ]
    },
    friendsPackage: {
      price: "2,700",
      duration: "9 Days / 8 Nights",
      perks: [
        "Las Vegas Strip Penthouse Suite Split",
        "Grand Canyon Helicopter & Skywalk Tour",
        "California Highway 1 Mustang Convertible Rental",
        "Universal Studios Hollywood VIP Access",
        "Vegas VIP Nightclub Access Tickets"
      ]
    }
  },
  {
    id: "australia",
    name: "Australia",
    flag: "🇦🇺",
    weatherCity: "Sydney", weatherLat: -33.8688, weatherLng: 151.2093,
    image: "https://cdn.britannica.com/96/100196-050-C92064E0/Sydney-Opera-House-Port-Jackson.jpg",
    famousPlace: "Sydney Opera House",
    morePlaces: [{ name: "Great Barrier Reef", image: "https://upload.wikimedia.org/wikipedia/commons/c/c8/Great_Barrier_Reef_(aerial_view).JPG" }, { name: "Uluru (Ayers Rock)", image: "https://upload.wikimedia.org/wikipedia/commons/f/f9/Ayers_Rock_Uluru.jpg" }],
    famousPlaceImage: "https://images.unsplash.com/photo-1524820197278-540916411e20?auto=format&fit=crop&w=800&q=80",
    category: "study",
    hotelTheme: "modern",
    phoneCode: "+61",
    colleges: [
      { name: "University of Melbourne", fee: "$38,000 / Yr", rating: "4.9", city: "Melbourne" },
      { name: "Australian National University (ANU)", fee: "$37,000 / Yr", rating: "4.8", city: "Canberra" },
      { name: "University of Sydney", fee: "$39,000 / Yr", rating: "4.8", city: "Sydney" },
      { name: "UNSW Sydney", fee: "$40,000 / Yr", rating: "4.7", city: "Sydney" }
    ],
    studentPackage: {
      price: "1,700",
      duration: "Visa & Entry Prep",
      perks: [
        "Subclass 500 Student Visa Guidance",
        "OSHC Medical Insurance Setup Assistance",
        "Off-campus student apartment searches",
        "CV Localization for Australian Internships",
        "Sydney/Melbourne Transit Card preloaded"
      ]
    },
    familyPackage: {
      price: "3,300",
      duration: "9 Days / 8 Nights",
      perks: [
        "Harbor View Apartments in Sydney & Melbourne",
        "Great Barrier Reef Private Snorkel Tour",
        "Taronga Zoo Wild Life Sydney Tickets",
        "Gold Coast Theme Park family passes",
        "Chauffeured Airport & Scenic Trips"
      ]
    },
    friendsPackage: {
      price: "2,550",
      duration: "8 Days / 7 Nights",
      perks: [
        "Surfers Paradise Beachfront Group Villa",
        "Great Ocean Road Scenic Campervan Rental",
        "BridgeClimb Sydney Harbor Bridge Tickets",
        "Private Surf Lesson with Pro Surf Instructors",
        "Great Barrier Reef Scuba Diving Passes"
      ]
    }
  },
  {
    id: "france",
    name: "France",
    flag: "🇫🇷",
    weatherCity: "Paris", weatherLat: 48.8566, weatherLng: 2.3522,
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80",
    famousPlace: "Eiffel Tower Paris",
    morePlaces: [{ name: "Louvre Museum, Paris", image: "https://upload.wikimedia.org/wikipedia/commons/6/66/Louvre_Museum_Wikimedia_Commons.jpg" }, { name: "Mont Saint-Michel", image: "https://upload.wikimedia.org/wikipedia/commons/0/0d/Mont_St_Michel_at_sunrise.jpg" }],
    famousPlaceImage: "https://images.unsplash.com/photo-1431274172761-fca41d930114?auto=format&fit=crop&w=800&q=80",
    category: "leisure",
    hotelTheme: "metropolitan",
    phoneCode: "+33",
    colleges: [
      { name: "Université Paris-Saclay", fee: "€243 / Yr (Public)", rating: "4.8", city: "Paris" },
      { name: "Sorbonne University", fee: "€243 / Yr (Public)", rating: "4.7", city: "Paris" },
      { name: "École Polytechnique", fee: "€12,000 / Yr", rating: "4.9", city: "Palaiseau" },
      { name: "Sciences Po", fee: "€14,000 / Yr", rating: "4.6", city: "Paris" }
    ],
    studentPackage: {
      price: "1,400",
      duration: "Campus France Assistant",
      perks: [
        "Campus France Dossier Assistance",
        "CAF Housing Subsidy application support",
        "Cité Universitaire accommodation booking",
        "Schengen Visa Fast-Track submission",
        "French conversational classes (A1 level)"
      ]
    },
    familyPackage: {
      price: "2,950",
      duration: "8 Days / 7 Nights",
      perks: [
        "Luxurious Paris Apartment near Louvre",
        "Disneyland Paris 2-Day Park Tickets",
        "Louvre Museum & Seine River Cruise FastPass",
        "Bullet Train Tickets to French Riviera (Nice)",
        "Daily Fresh Croissants & Breakfast Basket"
      ]
    },
    friendsPackage: {
      price: "2,200",
      duration: "7 Days / 6 Nights",
      perks: [
        "Charming Villa Stay in French Riviera",
        "Nice to Monaco Coastal Day Road Trip",
        "Wine Tasting & Vineyard Guided Tour in Bordeaux",
        "Eiffel Tower summit skip-the-line group ticket",
        "Yacht Sunset Cruise from Cannes"
      ]
    }
  },
  {
    id: "italy",
    name: "Italy",
    flag: "🇮🇹",
    weatherCity: "Rome", weatherLat: 41.9028, weatherLng: 12.4964,
    image: "https://cdn.britannica.com/36/162636-050-932C5D49/Colosseum-Rome-Italy.jpg",
    famousPlace: "Colosseum Rome",
    morePlaces: [{ name: "Leaning Tower of Pisa", image: "https://upload.wikimedia.org/wikipedia/commons/f/f2/Leaning_Tower_of_Pisa.jpg" }, { name: "Venice Grand Canal", image: "https://upload.wikimedia.org/wikipedia/commons/f/f4/Venice_Gondola_Grand_Canal.jpg" }],
    famousPlaceImage: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80",
    category: "leisure",
    hotelTheme: "metropolitan",
    phoneCode: "+39",
    colleges: [
      { name: "University of Bologna", fee: "€1,000 - €3,000 / Yr", rating: "4.8", city: "Bologna" },
      { name: "Sapienza University of Rome", fee: "€1,200 - €2,900 / Yr", rating: "4.7", city: "Rome" },
      { name: "Politecnico di Milano", fee: "€3,500 / Yr", rating: "4.8", city: "Milan" },
      { name: "University of Padua", fee: "€2,600 / Yr", rating: "4.6", city: "Padua" }
    ],
    studentPackage: {
      price: "1,250",
      duration: "University Enroll Assistance",
      perks: [
        "Dichiarazione di Valore (DV) Guidance",
        "Italian Student Visa interview mock prep",
        "Regional DSU Scholarship application help",
        "Student studio booking in Rome/Milan",
        "Codice Fiscale tax registration helper"
      ]
    },
    familyPackage: {
      price: "2,800",
      duration: "9 Days / 8 Nights",
      perks: [
        "Grand Historical Hotels in Rome, Florence & Venice",
        "Colosseum & Vatican Museums VIP skip-the-line",
        "Venice Private Gondola Ride with Musician",
        "Neapolitan Pizza Making Class for Family",
        "First-Class Frecciarossa Train Tickets"
      ]
    },
    friendsPackage: {
      price: "2,100",
      duration: "8 Days / 7 Nights",
      perks: [
        "Amalfi Coast Cliffside Group Apartment",
        "Vespa Rental for a Day in Rome/Amalfi",
        "Florence Uffizi Gallery & Pisa Day Trip",
        "Boat Charter in Lake Como / Venice",
        "Group Dinner with Wine Tasting in Tuscany"
      ]
    },
    honeymoonPackage: {
      price: "2,950",
      duration: "7 Days / 6 Nights",
      perks: [
        "Romantic Venice Canal-view Suite",
        "Private Sunset Gondola Ride for Two",
        "Candlelight Dinner Cruise in Lake Como",
        "Tuscany Vineyard Couples Wine Tour",
        "Complimentary Rose Petal Room Decoration"
      ]
    }
  },
  {
    id: "spain",
    name: "Spain",
    flag: "🇪🇸",
    weatherCity: "Barcelona", weatherLat: 41.3874, weatherLng: 2.1686,
    image: "https://media02.stockfood.com/largepreviews/MzE3NTE5MTQz/10242553-View-of-Sagrada-Familia-facade-with-blue-sky-in-Barcelona-Spain.jpg",
    famousPlace: "Sagrada Familia Barcelona",
    morePlaces: [{ name: "Alhambra, Granada", image: "https://upload.wikimedia.org/wikipedia/commons/8/8c/The_whole_Alhambra_Granada_Spain.jpg" }, { name: "Park Güell, Barcelona", image: "https://upload.wikimedia.org/wikipedia/commons/6/65/Park_G%C3%BCell_Barcelona_city_view.JPG" }],
    famousPlaceImage: "https://images.unsplash.com/photo-1583779457094-0eccfa2e40a1?auto=format&fit=crop&w=800&q=80",
    category: "leisure",
    hotelTheme: "metropolitan",
    phoneCode: "+34",
    colleges: [
      { name: "University of Barcelona", fee: "€2,000 - €4,000 / Yr", rating: "4.7", city: "Barcelona" },
      { name: "Autonomous University of Barcelona", fee: "€2,500 / Yr", rating: "4.6", city: "Barcelona" },
      { name: "Complutense University of Madrid", fee: "€1,500 - €3,000 / Yr", rating: "4.7", city: "Madrid" },
      { name: "Autonomous University of Madrid", fee: "€2,000 / Yr", rating: "4.5", city: "Madrid" }
    ],
    studentPackage: {
      price: "1,150",
      duration: "Intake Assist",
      perks: [
        "Empadronamiento registration assistance",
        "Student NIE/TIE card processing guide",
        "Affordable room booking in Madrid/Barcelona",
        "Spanish health insurance policy selection",
        "Schengen Area travel support documentation"
      ]
    },
    familyPackage: {
      price: "2,600",
      duration: "8 Days / 7 Nights",
      perks: [
        "Modern Family Suite in Madrid & Barcelona",
        "Sagrada Familia & Park Guell Premium Guided Entry",
        "Real Madrid Santiago Bernabeu Stadium Tour Passes",
        "Flamenco Show with traditional Tapas Dinner",
        "AVE High-speed train tickets"
      ]
    },
    friendsPackage: {
      price: "1,950",
      duration: "7 Days / 6 Nights",
      perks: [
        "Ibiza Beach Club Pass & Hotel Booking",
        "Barcelona Nightclub VIP Group Access",
        "Costa Brava Catamaran Party Cruise tickets",
        "Tapas & Sangria Tasting Tour in Seville",
        "Group Airport Private Van Transfers"
      ]
    }
  },
  {
    id: "turkey",
    name: "Turkey",
    flag: "🇹🇷",
    weatherCity: "Istanbul", weatherLat: 41.0082, weatherLng: 28.9784,
    image: "https://media.istockphoto.com/id/1185460665/photo/colorful-hot-air-balloon-flying-over-cappadocia-turkey.jpg?s=612x612&w=0&k=20&c=Jxe_J0tzzRuNQbtEMINVZsb9ti49U9fmyYhn6sub8oU=",
    famousPlace: "Hot Air Balloons Cappadocia",
    morePlaces: [{ name: "Hagia Sophia, Istanbul", image: "https://upload.wikimedia.org/wikipedia/commons/0/06/Istanbul_Hagia_Sophia_Sultanahmed.JPG" }, { name: "Pamukkale Terraces", image: "https://upload.wikimedia.org/wikipedia/commons/5/53/Pamukkale_Hierapolis_Travertine_pools.JPG" }],
    famousPlaceImage: "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=800&q=80",
    category: "leisure",
    hotelTheme: "tropical",
    phoneCode: "+90",
    colleges: [
      { name: "Middle East Technical University (METU)", fee: "$500 - $1,500 / Yr", rating: "4.7", city: "Ankara" },
      { name: "Koç University", fee: "$15,000 / Yr (Private)", rating: "4.8", city: "Istanbul" },
      { name: "Istanbul Technical University (ITU)", fee: "$600 - $2,000 / Yr", rating: "4.6", city: "Istanbul" },
      { name: "Bilkent University", fee: "$14,000 / Yr (Private)", rating: "4.7", city: "Ankara" }
    ],
    studentPackage: {
      price: "950",
      duration: "Study Entry Guide",
      perks: [
        "Turkish Student Visa documentation support",
        "Equivalency (Denklik) Certificate Assistance",
        "Private/State Dormitory room booking assistance",
        "Turkish Residence Permit (Ikamet) application",
        "Turkish Language Basic Level course"
      ]
    },
    familyPackage: {
      price: "1,950",
      duration: "8 Days / 7 Nights",
      perks: [
        "Cave Hotel Family Suite in Cappadocia",
        "Bosphorus Dinner Cruise with Traditional Show",
        "Hagia Sophia & Topkapi Palace Guided Tour",
        "Cappadocia Deluxe Hot Air Balloon Ride for Family",
        "All Domestic Flights & Transfers Included"
      ]
    },
    friendsPackage: {
      price: "1,450",
      duration: "7 Days / 6 Nights",
      perks: [
        "Antalya All-Inclusive Beach Resort stay",
        "Cappadocia ATVs Quad Biking Sunset Group Tour",
        "Istanbul Istiklal Street Guided Food Crawl",
        "Pamukkale Thermal Pools Excursion Tickets",
        "Traditional Turkish Bath & Spa group booking"
      ]
    }
  },
  {
    id: "morocco",
    name: "Morocco",
    flag: "🇲🇦",
    weatherCity: "Marrakech", weatherLat: 31.6295, weatherLng: -7.9811,
    image: "https://imagedelivery.net/UpBbDZmjrt-WGPYbM3yOCA/article-467-jemaa-el-fna-square-an-open-air-theatre-1648358296539208a923d00.51263813/w=469,h=313",
    famousPlace: "Jemaa el-Fna Marrakech",
    morePlaces: [{ name: "Sahara Desert Dunes, Merzouga", image: "https://upload.wikimedia.org/wikipedia/commons/5/51/Merzouga_Desert.jpg" }, { name: "Hassan II Mosque, Casablanca", image: "https://upload.wikimedia.org/wikipedia/commons/e/ec/Sunrise_in_Casablanca_with_Hassan_II_Mosque.jpg" }],
    famousPlaceImage: "https://upload.wikimedia.org/wikipedia/commons/7/7f/Maroc_Marrakech_Jemaa-el-Fna_Luc_Viatour.JPG",
    category: "leisure",
    hotelTheme: "metropolitan",
    phoneCode: "+212",
    colleges: [
      { name: "Mohammed V University Rabat", fee: "$1,500 / Yr", rating: "4.4", city: "Rabat" },
      { name: "Al Akhawayn University", fee: "$8,000 / Yr", rating: "4.6", city: "Ifrane" },
      { name: "Hassan II University", fee: "$1,200 / Yr", rating: "4.3", city: "Casablanca" },
      { name: "Cadi Ayyad University", fee: "$1,000 / Yr", rating: "4.2", city: "Marrakech" }
    ],
    studentPackage: {
      price: "750",
      duration: "Study Visa Prep",
      perks: [
        "Moroccan Student Visa Documentation Support",
        "University Application Assistance in Rabat/Casablanca",
        "Student Residence Hall Booking Help",
        "Local SIM Card & Banking Setup Guide",
        "Arabic & French Language Basic Course Access"
      ]
    },
    familyPackage: {
      price: "1,850",
      duration: "7 Days / 6 Nights",
      perks: [
        "Luxury Riad Family Suite in Marrakech Medina",
        "Sahara Desert Overnight Camel Trek & Camp",
        "Guided Tour of Fes Ancient Medina & Tanneries",
        "Atlas Mountains & Cascades d'Ouzoud Excursion",
        "Daily Moroccan Cuisine Breakfast & Traditional Dinner"
      ]
    },
    friendsPackage: {
      price: "1,350",
      duration: "7 Days / 6 Nights",
      perks: [
        "Boutique Riad Group Stay in Marrakech",
        "Quad Biking in Agafay Desert at Sunset",
        "Chefchaouen Blue City Photo Tour",
        "Moroccan Hammam & Spa Group Session",
        "Casablanca Hassan II Mosque & Corniche Night Tour"
      ]
    }
  },
  {
    id: "dubai",
    name: "United Arab Emirates",
    flag: "🇦🇪",
    weatherCity: "Dubai", weatherLat: 25.2048, weatherLng: 55.2708,
    image: "https://t4.ftcdn.net/jpg/03/85/46/27/360_F_385462707_owlA1exl4DBKVO7N6TvTHm447mT5VKtA.jpg",
    famousPlace: "Burj Khalifa Dubai",
    morePlaces: [{ name: "Palm Jumeirah", image: "https://upload.wikimedia.org/wikipedia/commons/7/77/Palm_Jumeirah_from_Dubai_Marina.jpg" }, { name: "Dubai Marina Skyline", image: "https://upload.wikimedia.org/wikipedia/commons/e/e6/Dubai_Marina_Skyline.jpg" }],
    famousPlaceImage: "https://images.unsplash.com/photo-1582672060674-bc2bd808a8b5?auto=format&fit=crop&w=800&q=80",
    category: "leisure",
    hotelTheme: "modern",
    phoneCode: "+971",
    colleges: [
      { name: "American University in Dubai (AUD)", fee: "$22,000 / Yr", rating: "4.8", city: "Dubai" },
      { name: "Zayed University", fee: "$18,000 / Yr", rating: "4.5", city: "Abu Dhabi" },
      { name: "United Arab Emirates University", fee: "$15,000 / Yr", rating: "4.7", city: "Al Ain" },
      { name: "Khalifa University", fee: "$25,000 / Yr", rating: "4.9", city: "Abu Dhabi" }
    ],
    studentPackage: {
      price: "1,600",
      duration: "Student Visa Portal",
      perks: [
        "Student Visa Medical & Emirates ID Assistance",
        "Student Studio Booking near Dubai Knowledge Park",
        "NOL Metro Transportation Silver Card preloaded",
        "Part-time campus internship guidance",
        "Discount cards for retail & dining across Dubai"
      ]
    },
    familyPackage: {
      price: "2,750",
      duration: "7 Days / 6 Nights",
      perks: [
        "Luxury Suite in Downtown Dubai",
        "Burj Khalifa 124th Floor Entry & Dubai Mall Aquarium Tickets",
        "Desert Safari Tour with BBQ Dinner & Dune Bashing",
        "Aquaventure Waterpark Atlantis Family Pass",
        "Private chauffeur service for 7 days"
      ]
    },
    friendsPackage: {
      price: "2,050",
      duration: "7 Days / 6 Nights",
      perks: [
        "Modern Apartment Stay in Dubai Marina",
        "Yacht Party Cruise with BBQ & Live DJ",
        "Desert Safari with Quad Biking and Sandboarding",
        "Ain Dubai & Sky Views Glass Slide Ticket",
        "Dubai Nightclubs Lounge Table Reservations"
      ]
    }
  },
  {
    id: "singapore",
    name: "Singapore",
    flag: "🇸🇬",
    weatherCity: "Singapore", weatherLat: 1.3521, weatherLng: 103.8198,
    image: "https://media.cntraveler.com/photos/5a90b72e3e9f9737bfc6d0de/16:9/w_2560,c_limit/Gardens-by-the-Bay__2018_Gardens-by-the-Bay.jpg",
    famousPlace: "Gardens by the Bay",
    morePlaces: [{ name: "Marina Bay Sands", image: "https://upload.wikimedia.org/wikipedia/commons/0/08/Marina_Bay_Sands_-_Flickr_-_LeonardKong.jpg" }, { name: "Merlion Park", image: "https://upload.wikimedia.org/wikipedia/commons/f/f2/Merlion_and_the_Singapore_Skyline.JPG" }],
    famousPlaceImage: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=800&q=80",
    category: "study",
    hotelTheme: "modern",
    phoneCode: "+65",
    colleges: [
      { name: "National University of Singapore (NUS)", fee: "SGD 30,000 / Yr", rating: "5.0", city: "Singapore" },
      { name: "Nanyang Technological University (NTU)", fee: "SGD 28,000 / Yr", rating: "4.9", city: "Singapore" },
      { name: "Singapore Management University (SMU)", fee: "SGD 25,000 / Yr", rating: "4.8", city: "Singapore" },
      { name: "Singapore University of Technology and Design", fee: "SGD 29,000 / Yr", rating: "4.7", city: "Singapore" }
    ],
    studentPackage: {
      price: "1,900",
      duration: "Student Pass Prep",
      perks: [
        "ICA Student Pass application processing",
        "Tuition Grant Scheme advisory support",
        "HDB/Condo student room placement service",
        "EZ-Link Transit Card with initial fare load",
        "Singapore local culture and orientation seminar"
      ]
    },
    familyPackage: {
      price: "3,300",
      duration: "7 Days / 6 Nights",
      perks: [
        "5-Star Marina Bay Sands View Family Suite",
        "Gardens by the Bay & Flower Dome Ticket",
        "Universal Studios Singapore Sentosa passes",
        "Singapore Zoo & Night Safari Tram Tickets",
        "Private VIP Airport transfers"
      ]
    },
    friendsPackage: {
      price: "2,600",
      duration: "7 Days / 6 Nights",
      perks: [
        "Boutique Hotel Stay in Chinatown/Clarke Quay",
        "Sentosa Mega Adventure Park Zipline Passes",
        "Clarke Quay Rooftop Bar Drink Vouchers",
        "Cable Car & Wings of Time Night Show VIP Tickets",
        "Group Hawker Center Guided Food Discovery Tour"
      ]
    }
  },
  {
    id: "thailand",
    name: "Thailand",
    flag: "🇹🇭",
    weatherCity: "Bangkok", weatherLat: 13.7563, weatherLng: 100.5018,
    image: "https://img.magnific.com/free-photo/long-boat-blue-water-maya-bay-phi-phi-island-krabi-thailand_335224-895.jpg",
    famousPlace: "Phi Phi Islands",
    morePlaces: [{ name: "Grand Palace, Bangkok", image: "https://upload.wikimedia.org/wikipedia/commons/7/7f/Grand_Palace_Bangkok.jpg" }, { name: "Wat Arun Temple", image: "https://upload.wikimedia.org/wikipedia/commons/c/ca/Chao_Phraya_-_Wat_Arun.JPG" }],
    famousPlaceImage: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80",
    category: "leisure",
    hotelTheme: "tropical",
    phoneCode: "+66",
    colleges: [
      { name: "Chulalongkorn University", fee: "$4,000 / Yr", rating: "4.7", city: "Bangkok" },
      { name: "Mahidol University", fee: "$3,800 / Yr", rating: "4.6", city: "Bangkok" },
      { name: "Chiang Mai University", fee: "$2,500 / Yr", rating: "4.5", city: "Chiang Mai" },
      { name: "Thammasat University", fee: "$3,500 / Yr", rating: "4.5", city: "Bangkok" }
    ],
    studentPackage: {
      price: "850",
      duration: "Visa Portal Prep",
      perks: [
        "Non-Immigrant ED Visa documentation support",
        "Affordable condo listing near campus selection",
        "Health insurance selection assistance",
        "Thai local mobile SIM card with Unlimited Data",
        "Local banking account setup advisory"
      ]
    },
    familyPackage: {
      price: "1,650",
      duration: "8 Days / 7 Nights",
      perks: [
        "Luxury Villa Stay in Phuket (Beachfront)",
        "Phi Phi Islands Speedboat Family Tour with Lunch",
        "Bangkok Grand Palace & Temples Guided Tour",
        "Safari World Bangkok Entry & Buffet Lunch Tickets",
        "Private VIP Van with Driver for the duration"
      ]
    },
    friendsPackage: {
      price: "1,200",
      duration: "8 Days / 7 Nights",
      perks: [
        "Bangkok Sukhumvit Hotel & Phuket Resort Split",
        "Patong Beach Jet Ski & Parasailing passes",
        "James Bond Island Longtail Boat Cruise",
        "Bangkok Sky Bar Sunset Cocktail group reservations",
        "Phuket FantaSea Theme Park VIP Passes"
      ]
    }
  },
  {
    id: "bali",
    name: "Indonesia",
    flag: "🇮🇩",
    weatherCity: "Denpasar", weatherLat: -8.6705, weatherLng: 115.2126,
    image: "https://media.istockphoto.com/id/619236614/photo/sacred-monkey-forest-sanctuary-in-ubud-bali-indonesia.jpg?s=612x612&w=0&k=20&c=FkOigXiMF_1bkysIUBxYGSyBN-PwOUKZlYKIjOUsNvw=",
    famousPlace: "Ubud Monkey Forest Temple",
    morePlaces: [{ name: "Tanah Lot Temple", image: "https://upload.wikimedia.org/wikipedia/commons/4/4c/Pura_Tanah_Lot.jpg" }, { name: "Tegallalang Rice Terraces", image: "https://upload.wikimedia.org/wikipedia/commons/a/aa/Tegallalang_Rice_Terraces.jpg" }],
    famousPlaceImage: "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=800&q=80",
    category: "leisure",
    hotelTheme: "tropical",
    phoneCode: "+62",
    colleges: [
      { name: "University of Indonesia", fee: "$3,000 / Yr", rating: "4.7", city: "Jakarta" },
      { name: "Gadjah Mada University", fee: "$2,800 / Yr", rating: "4.6", city: "Yogyakarta" },
      { name: "Bandung Institute of Technology", fee: "$3,500 / Yr", rating: "4.8", city: "Bandung" }
    ],
    studentPackage: {
      price: "800",
      duration: "Study Prep System",
      perks: [
        "Study KITAS Visa application support",
        "Student homestay room selection assistance",
        "Indonesian language basic crash course",
        "Transit Card (TransJakarta) preloaded",
        "Local advisor support during arrival week"
      ]
    },
    familyPackage: {
      price: "1,950",
      duration: "8 Days / 7 Nights",
      perks: [
        "Luxury Private Pool Villa in Ubud (5-Star)",
        "Ubud Sacred Monkey Forest & Rice Terrace Tour",
        "Tanah Lot Temple Sunset Excursion with Driver",
        "Bali Safari & Marine Park Family VIP Package",
        "Daily Organic Floating Breakfast in the Pool"
      ]
    },
    friendsPackage: {
      price: "1,350",
      duration: "7 Days / 6 Nights",
      perks: [
        "Beach Club Villa Stay in Seminyak",
        "Mount Batur Sunrise Volcano Trekking Guided Hike",
        "Nusa Penida Kelingking Beach Snorkel Speedboat Trip",
        "Waterbom Bali Waterpark skip-the-line group passes",
        "Private Surf Lesson & Board Rental in Kuta"
      ]
    },
    honeymoonPackage: {
      price: "2,200",
      duration: "6 Days / 5 Nights",
      perks: [
        "Private Pool Villa with Rice Terrace View",
        "Romantic Candlelight Dinner on the Beach",
        "Couples Spa & Balinese Massage Session",
        "Sunset Cruise for Two in Nusa Dua",
        "Complimentary Honeymoon Decoration & Cake"
      ]
    }
  },
  {
    id: "newzealand",
    name: "New Zealand",
    flag: "🇳🇿",
    weatherCity: "Queenstown", weatherLat: -45.0312, weatherLng: 168.6626,
    image: "https://cdn.britannica.com/51/59851-050-02ED07E5/Mitre-Peak-waters-Milford-Sound-Fiordland-National.jpg",
    famousPlace: "Milford Sound Fjord",
    morePlaces: [{ name: "Hobbiton Movie Set", image: "https://upload.wikimedia.org/wikipedia/commons/4/41/Hobbiton_Movie_Set,_Matamata,_New_Zealand_2016_(50796595363).jpg" }, { name: "Lake Wakatipu, Queenstown", image: "https://upload.wikimedia.org/wikipedia/commons/d/d3/Queenstown_and_Lake_Wakatipu.JPG" }],
    famousPlaceImage: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=800&q=80",
    category: "study",
    hotelTheme: "modern",
    phoneCode: "+64",
    colleges: [
      { name: "University of Auckland", fee: "$28,000 / Yr", rating: "4.9", city: "Auckland" },
      { name: "University of Otago", fee: "$26,000 / Yr", rating: "4.8", city: "Dunedin" },
      { name: "Victoria University of Wellington", fee: "$25,000 / Yr", rating: "4.7", city: "Wellington" },
      { name: "University of Canterbury", fee: "$27,000 / Yr", rating: "4.7", city: "Christchurch" }
    ],
    studentPackage: {
      price: "1,750",
      duration: "Visa & Entry Prep",
      perks: [
        "Fee Paying Student Visa Application Assistance",
        "Post-Study Work Visa Pathways planning guide",
        "Accommodation placement (University Hostels)",
        "Student Discount Card (StudentCard NZ) setup",
        "Travel & Medical Insurance setup assistant"
      ]
    },
    familyPackage: {
      price: "3,400",
      duration: "9 Days / 8 Nights",
      perks: [
        "Premium Apartment Stays in Auckland & Queenstown",
        "Hobbiton Movie Set Guided Family Tour",
        "Milford Sound Scenic Cruise with Lunch",
        "Rotorua Maori Cultural Experience & Buffet",
        "All Wheel Drive Premium Car Rental (SUV)"
      ]
    },
    friendsPackage: {
      price: "2,650",
      duration: "9 Days / 8 Nights",
      perks: [
        "Queenstown Adventure Hub Cabin stay",
        "Nevis Bungy Jump or Canyon Swing Tickets",
        "Franz Josef Glacier Heli-Hike Scenic Adventure",
        "Car Rental (SUV with snow chains / roof rack)",
        "Lord of the Rings Scenic Tour Passes"
      ]
    },
    honeymoonPackage: {
      price: "3,150",
      duration: "7 Days / 6 Nights",
      perks: [
        "Lakeside Romantic Suite in Queenstown",
        "Private Milford Sound Sunset Cruise for Two",
        "Couples Wine Tasting Tour in Central Otago",
        "Helicopter Scenic Flight over Fjords",
        "Complimentary Champagne & Room Decoration"
      ]
    }
  },
  {
    id: "netherlands",
    name: "Netherlands",
    flag: "🇳🇱",
    weatherCity: "Amsterdam", weatherLat: 52.3676, weatherLng: 4.9041,
    image: "https://media.cnn.com/api/v1/images/stellar/prod/190315131613-07-netherlands-happiest-coutries-2018.jpg?q=w_3000,h_1882,x_0,y_0,c_fill",
    famousPlace: "Amsterdam Canals",
    morePlaces: [{ name: "Keukenhof Tulip Gardens", image: "https://upload.wikimedia.org/wikipedia/commons/6/6b/Keukenhof_Tulip_Gardens_1.JPG" }, { name: "Windmills of Kinderdijk", image: "https://upload.wikimedia.org/wikipedia/commons/3/3e/The_windmills_of_Kinderdijk.JPG" }],
    famousPlaceImage: "https://upload.wikimedia.org/wikipedia/commons/3/37/Amsterdam_Canals_-_July_2006.jpg",
    category: "study",
    hotelTheme: "metropolitan",
    phoneCode: "+31",
    colleges: [
      { name: "University of Amsterdam (UvA)", fee: "€9,000 - €15,000 / Yr", rating: "4.9", city: "Amsterdam" },
      { name: "Delft University of Technology", fee: "€15,000 / Yr", rating: "4.9", city: "Delft" },
      { name: "Utrecht University", fee: "€11,000 / Yr", rating: "4.8", city: "Utrecht" },
      { name: "Leiden University", fee: "€10,000 / Yr", rating: "4.7", city: "Leiden" }
    ],
    studentPackage: {
      price: "1,500",
      duration: "Student Visa Desk",
      perks: [
        "MVV Entry Visa & VVR Residence Permit support",
        "DUO Student Finance consultation guide",
        "Student Housing Corporation room allocation support",
        "Public Transport card (OV-chipkaart) setup",
        "Dutch bicycle purchase & lock guide"
      ]
    },
    familyPackage: {
      price: "3,000",
      duration: "8 Days / 7 Nights",
      perks: [
        "Luxury Boutique Stay in Amsterdam city center",
        "Van Gogh Museum & Rijksmuseum skip-the-line",
        "Amsterdam Classic Canal Cruise tickets",
        "Keukenhof Tulip Gardens Guided Tour (Seasonal)",
        "Daily Rental Bikes for the entire Family"
      ]
    },
    friendsPackage: {
      price: "2,250",
      duration: "7 Days / 6 Nights",
      perks: [
        "Modern Group Loft Stay in Amsterdam",
        "Heineken Experience VIP Brewery Tour Tickets",
        "Glow-in-the-dark Mini Golf & Beer Tasting",
        "Zaanse Schans Windmills Tour & Cheese tasting",
        "Private Electric Boat rental to drive yourself"
      ]
    }
  },
  {
    id: "norway",
    name: "Norway",
    flag: "🇳🇴",
    weatherCity: "Oslo", weatherLat: 59.9139, weatherLng: 10.7522,
    image: "https://cdn-imgix.headout.com/media/images/72867b07-5e3b-404e-b588-7e745bc986f7-1779281377557-395861.jpg?w=744&h=465&crop=faces&auto=compress%2Cformat&fit=min",
    famousPlace: "Geirangerfjord Cliffs",
    morePlaces: [{ name: "Northern Lights, Tromsø", image: "https://upload.wikimedia.org/wikipedia/commons/f/f7/Northern_Lights_-_Aurora_Borealis_Norway_Ringvass%C3%B8ya_Troms%C3%B8.jpg" }, { name: "Trolltunga Cliff", image: "https://upload.wikimedia.org/wikipedia/commons/1/1d/Trolltunga.jpg" }],
    famousPlaceImage: "https://upload.wikimedia.org/wikipedia/commons/d/d0/Geirangerfjord.JPG",
    category: "study",
    hotelTheme: "metropolitan",
    phoneCode: "+47",
    colleges: [
      { name: "University of Oslo", fee: "€0 (Public / Zero Tuition)", rating: "4.8", city: "Oslo" },
      { name: "University of Bergen", fee: "€0 (Public / Zero Tuition)", rating: "4.7", city: "Bergen" },
      { name: "NTNU", fee: "€0 (Public / Zero Tuition)", rating: "4.8", city: "Trondheim" },
      { name: "UiT The Arctic University of Norway", fee: "€0 (Public / Zero Tuition)", rating: "4.5", city: "Tromsø" }
    ],
    studentPackage: {
      price: "1,350",
      duration: "Semester Assist",
      perks: [
        "Norway Study Permit documentation guide",
        "SiO/Sammen Student Dormitory room booking help",
        "Tromsø Northern Lights orientation seminar",
        "Part-time job eligibility validation guidance",
        "Oslo Public Transit card (Ruter) loaded"
      ]
    },
    familyPackage: {
      price: "3,500",
      duration: "9 Days / 8 Nights",
      perks: [
        "Fjord-view Eco Lodge Stay for Family",
        "Norway in a Nutshell Train and Ferry Tour",
        "Oslo Viking Ship & Fram Museum Family Tickets",
        "Tromsø Husky Sledding Adventure (Winter/Spring)",
        "Dedicated SUV Rental with Unlimited GPS"
      ]
    },
    friendsPackage: {
      price: "2,800",
      duration: "8 Days / 7 Nights",
      perks: [
        "Lofoten Islands Cabins (Rorbuer) Booking",
        "Northern Lights Midnight Chasing Private Tour",
        "Fjord Kayaking & Hiking Guided Group Excursion",
        "Bergen Fløibanen Funicular Round-trip tickets",
        "Glacier hiking group permit & safety gear rental"
      ]
    }
  },
  {
    id: "greece",
    name: "Greece",
    flag: "🇬🇷",
    weatherCity: "Athens", weatherLat: 37.9838, weatherLng: 23.7275,
    image: "https://www.santoriniexperts.com/wp-content/uploads/brad-west-MAGEG1r5mdQ-unsplash-1024x576.jpg",
    famousPlace: "Santorini Blue Domes",
    morePlaces: [{ name: "Acropolis of Athens", image: "https://upload.wikimedia.org/wikipedia/commons/a/a1/Athens_Parthenon_Acropolis.jpg" }, { name: "Meteora Monasteries", image: "https://upload.wikimedia.org/wikipedia/commons/6/62/Greece_meteora_monasteries.JPG" }],
    famousPlaceImage: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=800&q=80",
    category: "leisure",
    hotelTheme: "tropical",
    phoneCode: "+30",
    colleges: [
      { name: "National and Kapodistrian University of Athens", fee: "€1,500 - €3,000 / Yr", rating: "4.6", city: "Athens" },
      { name: "Aristotle University of Thessaloniki", fee: "€1,500 - €2,500 / Yr", rating: "4.5", city: "Thessaloniki" },
      { name: "National Technical University of Athens", fee: "€1,200 / Yr", rating: "4.7", city: "Athens" }
    ],
    studentPackage: {
      price: "900",
      duration: "Enrollment Desk",
      perks: [
        "Greek Student Visa application process guide",
        "Tax Number (AFM) registration assistance",
        "Student residency booking help in Athens",
        "Sim Card Setup with Local Data Bundle",
        "Schengen Area travel support documentation"
      ]
    },
    familyPackage: {
      price: "2,700",
      duration: "8 Days / 7 Nights",
      perks: [
        "Stunning Cliffside Hotel Family Suite in Santorini",
        "Acropolis Athens VIP Private Guided Tour",
        "Santorini Sunset Yacht Sailing Tour with Buffet",
        "All Ferry Tickets (Athens - Mykonos - Santorini)",
        "Daily Greek Continental Breakfast Buffet"
      ]
    },
    friendsPackage: {
      price: "1,980",
      duration: "8 Days / 7 Nights",
      perks: [
        "Mykonos Group Beach Villa Stay",
        "Athens Ancient Sites Walk & Street Food Tour",
        "Mykonos Paradise Beach Party VIP Lounge Vouchers",
        "Santorini Volcano & Hot Springs Boat tour",
        "Group Ferry Passes between islands"
      ]
    },
    honeymoonPackage: {
      price: "2,800",
      duration: "7 Days / 6 Nights",
      perks: [
        "Cliffside Caldera-view Suite in Santorini",
        "Private Catamaran Sunset Cruise with Dinner",
        "Couples Photoshoot at Oia Sunset Point",
        "Romantic Wine Tasting at a Santorini Vineyard",
        "Complimentary Rose Petal Room Decoration"
      ]
    }
  },
  {
    id: "portugal",
    name: "Portugal",
    flag: "🇵🇹",
    weatherCity: "Lisbon", weatherLat: 38.7223, weatherLng: -9.1393,
    image: "https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?auto=format&fit=crop&w=1200&q=80",
    famousPlace: "Pena Palace Sintra",
    morePlaces: [{ name: "Belém Tower, Lisbon", image: "https://upload.wikimedia.org/wikipedia/commons/6/65/Torre_Bel%C3%A9m_April_2009-4a.jpg" }, { name: "Douro Valley Vineyards", image: "https://upload.wikimedia.org/wikipedia/commons/d/d2/The_Douro_Valley_vineyards.jpg" }],
    famousPlaceImage: "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=800&q=80",
    category: "leisure",
    hotelTheme: "tropical",
    phoneCode: "+351",
    colleges: [
      { name: "University of Lisbon", fee: "€950 - €3,500 / Yr", rating: "4.7", city: "Lisbon" },
      { name: "University of Porto", fee: "€900 - €3,200 / Yr", rating: "4.6", city: "Porto" },
      { name: "Nova University Lisbon", fee: "€1,200 - €4,000 / Yr", rating: "4.7", city: "Lisbon" },
      { name: "University of Coimbra", fee: "€800 - €2,800 / Yr", rating: "4.5", city: "Coimbra" }
    ],
    studentPackage: {
      price: "980",
      duration: "Enrollment Assist",
      perks: [
        "Portuguese Student Visa (Type D) application guide",
        "SEF Residence Permit registration assistance",
        "Student accommodation near campus booking help",
        "NHR & CNED academic credential recognition support",
        "Schengen Area free travel orientation & documents"
      ]
    },
    familyPackage: {
      price: "2,550",
      duration: "8 Days / 7 Nights",
      perks: [
        "Luxury Boutique Hotel Suite in Lisbon Baixa & Sintra",
        "Pena Palace & Moorish Castle VIP Guided Family Tour",
        "Douro Valley Wine Train Scenic Journey",
        "Algarve Golden Coast Beach Club Family Day Pass",
        "Daily Portuguese Pasteis de Nata Breakfast Buffet"
      ]
    },
    friendsPackage: {
      price: "1,880",
      duration: "7 Days / 6 Nights",
      perks: [
        "Trendy Apartment Stay in Lisbon LX Factory District",
        "Surfing Lessons & Board Rentals in Nazaré (Big Waves)",
        "Porto Ribeira Night Crawl & Wine Tasting Tour",
        "Sintra Palace Day Trip with E-Bike Rentals",
        "Fado Live Music Show & Seafood Dinner in Alfama"
      ]
    }
  }
];

// Generate Hotels Programmatically (5 per Country)
// This expands the data structure at runtime to maintain high detail without duplicating boilerplate.
const generateHotelsForCountry = (country) => {
  const hotelNames = [
    { name: "Royal Palace & Towers", suffix: "Palace" },
    { name: "Grand Imperial Resort", suffix: "Resort" },
    { name: "Horizon Heights Suite", suffix: "Suites" },
    { name: "Crestwood Luxury Inn", suffix: "Mansion" },
    { name: "Emerald Bay & Spa", suffix: "Spa Resort" }
  ];

  const descriptions = [
    "Experience world-class luxury featuring state-of-the-art automation, marble bathrooms, and scenic view terraces.",
    "A legendary 5-star destination offering refined culinary experiences, heated infinity pools, and round-the-clock butler service.",
    "Perfect blend of contemporary architecture and timeless hospitality, situated steps away from key historic landmarks.",
    "An oasis of peace designed for elite travelers. Features private gardens, Michelin-starred dining, and therapeutic spa facilities.",
    "Indulge in absolute opulence with top-tier amenities, custom design furnishings, and breathtaking panoramic skyline views."
  ];

  const amenitiesList = [
    ["Free Wi-Fi", "Infinity Pool", "Fitness Center", "Spa", "Michelin Dining", "Valet Parking"],
    ["Free Wi-Fi", "Room Service 24/7", "Bar/Lounge", "Swimming Pool", "Spa & Wellness", "Airport Shuttle"],
    ["Free Wi-Fi", "Panoramic Terrace", "Gym", "Concierge Desk", "Fine Dining", "Kids Club"],
    ["Free Wi-Fi", "Private Beach Access", "Heated Pool", "Luxury Spa", "Hot Tub", "Bicycle Rental"],
    ["Free Wi-Fi", "Rooftop Pool", "Cocktail Bar", "Boutique Shops", "Conference Hall", "Private Butler"]
  ];

  const hotels = [];
  const basePrice = country.id === "switzerland" || country.id === "morocco" ? 450 : 250;

  for (let i = 0; i < 5; i++) {
    const hotelId = `${country.id}_hotel_${i + 1}`;
    const hotelName = `${country.flag} The 5★ ${country.name} ${hotelNames[i].name}`;
    const price = basePrice + (i * 75);

    // Format phone number: code + random 7 digits
    const digits = Math.floor(1000000 + Math.random() * 9000000);
    const phoneNumber = `${country.phoneCode} 555 ${digits}`;

    const themeSet = HOTEL_IMAGE_SETS[country.hotelTheme];
    hotels.push({
      id: hotelId,
      name: hotelName,
      rating: 5,
      pricePerNight: price,
      phone: phoneNumber,
      description: `${descriptions[i]} This award-winning hotel in ${country.name} ensures a flawless visit for study, family, or business.`,
      amenities: amenitiesList[i],
      images: {
        ...themeSet,
        main: themeSet.mainSet[i % themeSet.mainSet.length]
      }
    });
  }

  return hotels;
};

// Map through source to generate full dataset
const COUNTRIES_DATA = COUNTRIES_SOURCE.map(c => {
  return {
    ...c,
    hotels: generateHotelsForCountry(c)
  };
});

// Blog Posts Dataset (SEO Friendly)
const BLOGS_DATA = [
  {
    id: "germany-tuition-free-2026",
    title: "🎓 How to Study in Germany for Free in 2026: Complete Step-by-Step Guide",
    excerpt: "Want to study in Europe without paying a single rupee in tuition? Germany is the #1 destination. Here is how you can enroll in zero-tuition programs.",
    content: `
      <h2>Why Germany is the Best Country for Students in 2026</h2>
      <p>Germany has established itself as an educational superpower by offering <strong>100% tuition-free higher education</strong> at public universities, even for international students from Asia and the Americas. Combined with low living costs and excellent post-study work permits, it stands as the absolute best country to study in the world.</p>
      
      <h3>Key Benefits of Studying in Germany:</h3>
      <ul>
        <li><strong>No Tuition Fees:</strong> Pay only a nominal semester contribution (€150 - €350) which includes a free public transport pass!</li>
        <li><strong>World-Class Universities:</strong> Home to top institutions like TU Munich and Heidelberg University.</li>
        <li><strong>Post-Study Work Permit:</strong> Get up to 18 months visa extension after graduation to search for a career.</li>
        <li><strong>English-Taught Degrees:</strong> Over 2,000 Bachelor's and Master's programs are taught entirely in English.</li>
      </ul>

      <h3>Step-by-Step Enrollment Guide:</h3>
      <ol>
        <li><strong>Find your program:</strong> Search the DAAD database for English-taught courses matching your background.</li>
        <li><strong>Verify Requirements:</strong> Check if your school certificate matches the German 'Abitur' (Higher Education Entrance Qualification).</li>
        <li><strong>Setup a Blocked Account:</strong> Deposit the required living expenses (approx. €11,900 for a full year) into a certified provider like Fintiba or Expatrio.</li>
        <li><strong>Apply via Uni-Assist or Direct Portal:</strong> Submit documents, transcripts, and language certificates.</li>
        <li><strong>Secure a Visa:</strong> Apply for the German Student Visa using your official university admission letter and blocked account receipt.</li>
      </ol>

      <p>Our <strong>Travel Trip Student Package</strong> helps you clear all visa blocks, search for accommodation, and secure your admission letter with ease. Contact our student advisory desk today!</p>
    `,
    image: "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=900&q=80",
    date: "June 4, 2026",
    author: "Travel Trip Education Desk",
    keywords: ["study in Germany free", "German student visa", "zero tuition universities", "study abroad 2026"]
  },
  {
    id: "luxury-family-travel-guide",
    title: "👨‍👩‍👧‍👦 The Ultimate 5-Star Family Vacation Planning Checklist",
    excerpt: "Planning a luxury family holiday? Avoid travel friction and keep children engaged with our expert checklist for international 5-star tours.",
    content: `
      <h2>Planning a Frictionless Luxury Family Holiday</h2>
      <p>Travelling with family requires detailed planning to balance luxury, safety, and entertainment. Whether you are heading to the alpine peaks of Switzerland or the vibrant theme parks of Dubai, a structured approach is essential.</p>
      
      <h3>1. Accommodation Matters: Choose 5-Star Family Suites</h3>
      <p>Always opt for hotels that provide multi-room suites or connecting rooms. Standard rooms can feel cramped, leading to irritable kids. Premium 5-star hotels like those featured in our catalog provide dedicated kids clubs, child-minding, and child-safe amenities.</p>

      <h3>2. Seamless Transportation</h3>
      <p>Avoid public transit queues with tired children. Pre-booked private chauffeur transfers ensure you travel in spacious SUVs straight from airport gates to hotel lobbies without delay.</p>

      <h3>3. Curated Excursions</h3>
      <p>Mix cultural highlights with amusement parks. In Switzerland, combine chocolate workshops with cable car mountain trips. In Singapore, balance the Gardens by the Bay with Universal Studios Sentosa.</p>

      <p>Let <strong>Travel Trip</strong> organize your family tour! We handle visas, private transport, and 5-star suites, guaranteeing an unforgettable memory for your loved ones.</p>
    `,
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80",
    author: "Travel Trip Family Concierge",
    date: "May 28, 2026",
    keywords: ["family vacation plan", "luxury family tour", "5 star hotels family", "travel checklist"]
  },
  {
    id: "friends-group-travel-destinations",
    title: "👥 5 Dream Destinations for an Epic Friends Adventure Trip",
    excerpt: "Tired of the group chat plans never leaving the chat room? Discover 5 incredible global destinations perfect for budget-friendly but luxurious group trips.",
    content: `
      <h2>Turn the Group Chat Plans into Reality</h2>
      <p>Group travel with friends builds bonds like nothing else. The ideal destination needs a balance of adventure, nightlife, budget flexibility, and great stays. Here are the top picks for 2026:</p>
      
      <h3>Top Group Destinations:</h3>
      <ul>
        <li><strong>Bali, Indonesia:</strong> Cliffside private pool villas, surfing, volcano trekking, and world-famous beach clubs.</li>
        <li><strong>Ibiza, Spain:</strong> Unrivaled Mediterranean nightlife, sailing charters, and historic castle exploration.</li>
        <li><strong>Interlaken, Switzerland:</strong> The adventure capital of Europe. Skydiving, canyon swings, and snowboarding.</li>
        <li><strong>Tokyo, Japan:</strong> Neon-lit nights, private karaoke suites, gaming hubs, and Michelin street foods.</li>
        <li><strong>Cappadocia, Turkey:</strong> Cave stays, hot air balloons at sunrise, and Quad biking across sandy canyons.</li>
      </ul>

      <h3>Tips for Planning Group Travel:</h3>
      <p>To avoid disagreements, always choose packages that have fixed group rates, pre-planned itineraries, and spacious multi-room arrangements. Group packages on <strong>Travel Trip</strong> offer built-in vehicle rentals and custom activities to ensure everyone is happy.</p>
    `,
    image: "https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=800&q=80",
    author: "Travel Trip Adventure Club",
    date: "May 20, 2026",
    keywords: ["group travel tips", "trip with friends destinations", "adventure group tour", "villas in Bali"]
  },
  {
    id: "visa-requirements-guide-2026",
    title: "🌐 International Travel Visa Cheat Sheet for 2026",
    excerpt: "Demystifying visa rules. Learn about eVisa, Visa on Arrival, Schengen requirements, and how to fast-track your applications.",
    content: `
      <h2>Navigating the 2026 Visa Landscape</h2>
      <p>Visa applications are often the biggest hurdle to global exploration. Knowing the type of visa required and preparing your documents in advance can save you time and money.</p>
      
      <h3>1. Schengen Visa (Europe)</h3>
      <p>Access 29 European countries with a single visa. Apply through the embassy of the country where you will spend the most time. Provide solid travel insurance, 5-star hotel bookings, and a detailed itinerary (which are all pre-packaged in Travel Trip bookings).</p>

      <h3>2. Electronic Travel Authorization (eTA) & eVisa</h3>
      <p>Countries like Canada, Turkey, UAE, and Singapore allow fast-track online visa forms. Approval takes from 24 to 72 hours. Ensure passport validity is over 6 months from arrival date.</p>

      <h3>3. Student Visa Prerequisites</h3>
      <p>For study destinations (Germany, UK, Canada), student visas require official University Offer Letters (CAS/I-20), medical insurance cover, and proof of financial block funds.</p>
    `,
    image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80",
    author: "Travel Trip Immigration Desk",
    date: "April 15, 2026",
    keywords: ["Schengen visa guide", "eVisa travel", "student visa requirements", "travel documents checklist"]
  },
  {
    id: "maldives-vs-bali-comparison",
    title: "🌴 Maldives vs Bali: Which Tropical Paradise is Right for You?",
    excerpt: "Stuck between booking Maldives or Bali? We break down the differences in costs, culture, dining, and luxury resorts to help you choose.",
    content: `
      <h2>The Great Tropical Showdown: Maldives or Bali?</h2>
      <p>Both destinations represent the pinnacle of tropical escapes, but they offer vastly different styles of travel. Let's compare them side-by-side to find your match:</p>
      
      <h3>Maldives: The Ultimate Private Island Retreat</h3>
      <p>If your goal is total relaxation, privacy, and living directly over turquoise waters, Maldives is your winner. It is a world of private resort islands, seaplane rides, snorkeling with manta rays, and dining under the stars. Perfect for romantic getaways or ultra-luxury family bonding.</p>

      <h3>Bali: The Cultural & Adventure Epicenter</h3>
      <p>If you want variety—jungle hikes, historic Hindu temples, volcanic sunrises, buzzing beach clubs, and organic cafes—Bali is unmatched. You can stay in a luxury cliffside villa in Seminyak, hike through Ubud rice terraces, and visit Nusa Penida in the same week. Great for friends and families who love active exploration.</p>

      <h3>Price Comparison:</h3>
      <p>Maldives is generally higher priced due to seaplane transfers and island imports. Bali offers exceptional luxury values, where 5-star villas are highly affordable.</p>
    `,
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80",
    author: "Travel Trip Resort Analysts",
    date: "March 10, 2026",
    keywords: ["Maldives vs Bali", "best tropical island", "Bali private pool villas", "Maldives resorts"]
  }
];

// Combine into one exportable/global model
const TRAVEL_TRIP_DATABASE = {
  countries: COUNTRIES_DATA,
  blogs: BLOGS_DATA
};