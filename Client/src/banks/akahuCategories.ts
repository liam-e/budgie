import type { AkahuTransaction } from "./akahu";

// Akahu uses New Zealand's standard categories: https://nzfcc.org. Those that aren't listed by name
// fall back to the one for their group.
const byName: Record<string, string> = {
  "Air transport services": "holidays-and-travel",
  Airports: "holidays-and-travel",
  "Hotels, motels, and other temporary accommodation": "holidays-and-travel",
  "Motor parks, campgrounds, holiday parks, recreational camps":
    "holidays-and-travel",
  "Travel agencies and tour operators": "holidays-and-travel",
  "Duty free stores": "holidays-and-travel",

  "Cafes and restaurants": "restaurants-and-cafes",
  "Fast food stores": "takeaway",
  "Bars, pubs, nightclubs": "pubs-bars-and-alcohol",
  "Liquor stores": "pubs-bars-and-alcohol",
  "Wineries, breweries, and distilleries": "pubs-bars-and-alcohol",
  "Cigarette, vape, and other smoking products": "tobacco-and-vaping",
  "Casino, lottery, and other gambling services": "lottery-and-gambling",
  "Media and entertainment streaming services": "tv-and-music",
  "Digital gaming products and services": "games-and-software",
  "Personal software (not elsewhere classified)": "games-and-software",
  "Art and craft supplies": "hobbies",
  "Hobby, toy, and physical game stores": "hobbies",
  "Musical equipment, recordings, and supplies": "hobbies",
  "Photography equipment and services": "hobbies",
  "Golf courses": "fitness-and-wellbeing",
  "Sports equipment and supplies": "fitness-and-wellbeing",
  "Gyms, fitness, aquatic facilities, yoga, pilates": "fitness-and-wellbeing",
  "Sports and athletic clubs": "fitness-and-wellbeing",
  "Gift and souvenir stores": "gifts-and-charity",
  "Floral supplies and services": "gifts-and-charity",
  "Welfare and charity": "gifts-and-charity",
  "Cash withdrawals": "none",

  "Haircuts and treatments": "hair-and-beauty",
  "Cosmetic supplies": "hair-and-beauty",
  "Cosmetic, health spas, and relaxation massage services": "hair-and-beauty",

  "Bicycle stores, rentals, and repairs": "cycling",
  "Bus and shuttle transport services": "public-transport",
  "Train and rail transport services": "public-transport",
  "Fuel stations": "fuel",
  "Electric vehicle charging services": "fuel",
  "Parking services": "parking",
  "Taxi, rideshare, and on-demand transport services": "taxis-and-share-cars",
  "Toll fees": "toll-roads",
  "Vehicle lending services": "car-repayments",

  "Child support": "family",
  "Childcare services": "family",
  "Child and infant clothing": "family",
  "Pets and related supplies, accommodation, and services": "pets",
  "Veterinary services": "pets",
  Insurance: "home-insurance-and-rates",
  "Local government": "home-insurance-and-rates",
  "Body corporate": "home-insurance-and-rates",
  "Building supplies": "home-maintenance-and-improvements",
  "Building and carpentry services": "home-maintenance-and-improvements",
  "Electrical supplies and services": "home-maintenance-and-improvements",
  "Hardware equipment and supplies": "home-maintenance-and-improvements",
  "Nurseries and garden supplies": "home-maintenance-and-improvements",
  "Painting supplies and services": "home-maintenance-and-improvements",
  "Plumbing and gasfitting supplies and services":
    "home-maintenance-and-improvements",
  "Computer equipment": "technology",
  "Electronic and appliance stores": "technology",
  "Internet services": "internet",
  "Telecommunication services": "mobile-phone",
  "Book stores": "news-magazines-and-books",
  "Newspapers, magazines, and literary subscriptions":
    "news-magazines-and-books",
  "Student loan services": "education-and-student-loans",

  Interest: "investments",
  Dividends: "investments",
  "Investment withdrawals": "investments",
};

const byGroup: Record<string, string> = {
  Appearance: "clothing-and-accessories",
  Education: "education-and-student-loans",
  Food: "groceries",
  Health: "health-and-medical",
  Household: "homeware-and-appliances",
  Housing: "rent-and-mortgage",
  Lifestyle: "events-and-gigs",
  "Professional Services": "life-admin",
  Transport: "car-insurance-and-maintenance",
  Utilities: "utilities",
};

/** The Budgie category that fits a transaction best, or "none". */
export const getAkahuCategory = ({
  type,
  amount,
  category,
}: AkahuTransaction) => {
  if (type === "TRANSFER") return "transfer";

  const group = category?.groups?.personal_finance?.name;
  const match =
    (category && byName[category.name]) ?? (group && byGroup[group]);
  if (match) return match;

  return amount > 0 ? "direct-credit" : "none";
};
