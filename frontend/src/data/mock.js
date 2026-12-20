export const FAVORITE_PLACES = [
  { id: "home", label: "Home", address: "12, Silver Oaks, Whitefield", icon: "House" },
  { id: "work", label: "Work", address: "Prestige Tower, MG Road", icon: "Briefcase" },
  { id: "gym", label: "Gym", address: "Cult.fit, Indiranagar", icon: "Barbell" },
];

export const RECENT_RIDES = [
  { id: "r1", from: "Whitefield", to: "Koramangala", date: "Yesterday, 8:42 PM", fare: 264, driver: "Aarohi K.", rating: 5 },
  { id: "r2", from: "Indiranagar", to: "HSR Layout", date: "Mon, 6:10 PM", fare: 189, driver: "Meera R.", rating: 5 },
  { id: "r3", from: "MG Road", to: "Airport T2", date: "Sat, 4:20 AM", fare: 812, driver: "Zoya P.", rating: 4 },
];

export const RIDE_TYPES = [
  { id: "shaki-pink", name: "SHAKI Pink", tag: "Verified woman driver", eta: "3 min", price: 189, seats: 4, icon: "CarSimple" },
  { id: "shaki-premium", name: "SHAKI Premium", tag: "Sedan · Extra legroom", eta: "5 min", price: 264, seats: 4, icon: "Car" },
  { id: "shaki-auto", name: "Pink Auto", tag: "Woman-driven auto", eta: "2 min", price: 96, seats: 3, icon: "Motorcycle" },
  { id: "shaki-xl", name: "SHAKI XL", tag: "SUV · Group of 6", eta: "7 min", price: 412, seats: 6, icon: "Van" },
];

export const NOTIFICATIONS = [
  { id: "n1", title: "Ride Guardian ready", body: "Your trusted contacts will now receive live ride updates.", time: "2m", type: "safety" },
  { id: "n2", title: "Wallet credited", body: "Ride refund of ₹96 added to your SHAKI wallet.", time: "1h", type: "wallet" },
  { id: "n3", title: "Verified woman driver", body: "Meera R. was your driver. Rate the ride to earn 20 SHAKI Points.", time: "Yesterday", type: "ride" },
  { id: "n4", title: "Promo · First-week", body: "Get 30% off your next 3 rides. Code: SAFE30", time: "2d", type: "promo" },
];

export const CONTACTS = [
  { id: "c1", name: "Mom", phone: "+91 98765 43210", relation: "Family" },
  { id: "c2", name: "Priya (bestie)", phone: "+91 90123 45678", relation: "Friend" },
  { id: "c3", name: "Rohan", phone: "+91 99887 76655", relation: "Family" },
];

export const HELPLINES = [
  { id: "h1", label: "Women's Helpline", number: "1091", color: "coral" },
  { id: "h2", label: "Police", number: "100", color: "guardian" },
  { id: "h3", label: "Ambulance", number: "102", color: "successGreen" },
  { id: "h4", label: "SHAKI Support", number: "1800-SHAKI", color: "warnAmber" },
];

export const DRIVER = {
  name: "Meera R.",
  car: "Toyota Glanza · KA 05 MR 2214",
  rating: 4.9,
  trips: 1284,
  verified: true,
  eta: 3,
  avatar: "https://images.unsplash.com/photo-1527593167147-e9c94a5883e6?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODF8MHwxfHNlYXJjaHwyfHx3b21hbiUyMGRyaXZpbmclMjBjYXIlMjBjb25maWRlbnR8ZW58MHx8fHwxNzg1MzI3NzY2fDA&ixlib=rb-4.1.0&q=85",
};

// Bengaluru default coordinates for the leaflet map
export const DEFAULT_CENTER = [12.9716, 77.5946];
export const PICKUP_COORD = [12.9784, 77.6408]; // Indiranagar-ish
export const DROP_COORD = [12.9352, 77.6245];   // Koramangala-ish

export const DRIVER_EARNINGS = {
  today: 1248,
  trips: 9,
  hoursOnline: 6.4,
  acceptance: 96,
  rating: 4.92,
};

export const DRIVER_REQUESTS = [
  { id: "req1", passenger: "Ananya", pickup: "Indiranagar 100ft Rd", drop: "Koramangala 5th Blk", fare: 189, distance: "5.2 km" },
  { id: "req2", passenger: "Rhea", pickup: "MG Road Metro", drop: "HSR Sector 2", fare: 264, distance: "7.8 km" },
];

export const WALLET_TX = [
  { id: "t1", label: "Ride · Whitefield → Koramangala", amount: -264, date: "Yesterday" },
  { id: "t2", label: "Added via UPI", amount: 500, date: "Mon" },
  { id: "t3", label: "Ride refund", amount: 96, date: "Sun" },
  { id: "t4", label: "Ride · MG Rd → Airport", amount: -812, date: "Last week" },
];
