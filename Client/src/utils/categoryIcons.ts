import type { IconType } from "react-icons";
import {
  FaArrowDown,
  FaBeer,
  FaBicycle,
  FaBolt,
  FaBus,
  FaCar,
  FaChild,
  FaChartLine,
  FaCocktail,
  FaCouch,
  FaCut,
  FaDice,
  FaDog,
  FaDumbbell,
  FaExchangeAlt,
  FaFileInvoice,
  FaFilm,
  FaGamepad,
  FaGasPump,
  FaGift,
  FaHeart,
  FaHome,
  FaKey,
  FaLaptop,
  FaMedkit,
  FaMoneyBillWave,
  FaNewspaper,
  FaPaintBrush,
  FaParking,
  FaPhone,
  FaPlane,
  FaQuestion,
  FaRoad,
  FaSchool,
  FaShoppingBasket,
  FaSmoking,
  FaTools,
  FaTshirt,
  FaTv,
  FaUmbrella,
  FaUtensils,
  FaWifi,
} from "react-icons/fa";

interface CategoryStyle {
  icon: IconType;
  /** One colour for each main category: home, personal, good life and transport. */
  background: string;
}

const home = (icon: IconType) => ({ icon, background: "bg-lime" });
const personal = (icon: IconType) => ({ icon, background: "bg-cheek" });
const goodLife = (icon: IconType) => ({ icon, background: "bg-coral" });
const transport = (icon: IconType) => ({ icon, background: "bg-sun" });
const other = (icon: IconType) => ({ icon, background: "bg-white" });

const styles: Record<string, CategoryStyle> = {
  home: home(FaHome),
  groceries: home(FaShoppingBasket),
  "home-insurance-and-rates": home(FaUmbrella),
  "home-maintenance-and-improvements": home(FaTools),
  "homeware-and-appliances": home(FaCouch),
  internet: home(FaWifi),
  pets: home(FaDog),
  "rent-and-mortgage": home(FaKey),
  utilities: home(FaBolt),

  personal: personal(FaHeart),
  "clothing-and-accessories": personal(FaTshirt),
  "education-and-student-loans": personal(FaSchool),
  family: personal(FaChild),
  "fitness-and-wellbeing": personal(FaDumbbell),
  "gifts-and-charity": personal(FaGift),
  "hair-and-beauty": personal(FaCut),
  "health-and-medical": personal(FaMedkit),
  investments: personal(FaChartLine),
  "life-admin": personal(FaFileInvoice),
  "mobile-phone": personal(FaPhone),
  "news-magazines-and-books": personal(FaNewspaper),
  technology: personal(FaLaptop),

  "good-life": goodLife(FaCocktail),
  "events-and-gigs": goodLife(FaFilm),
  "games-and-software": goodLife(FaGamepad),
  hobbies: goodLife(FaPaintBrush),
  "holidays-and-travel": goodLife(FaPlane),
  "lottery-and-gambling": goodLife(FaDice),
  "pubs-bars-and-alcohol": goodLife(FaBeer),
  "restaurants-and-cafes": goodLife(FaUtensils),
  takeaway: goodLife(FaUtensils),
  "tobacco-and-vaping": goodLife(FaSmoking),
  "tv-and-music": goodLife(FaTv),

  transport: transport(FaCar),
  "car-insurance-and-maintenance": transport(FaTools),
  "car-repayments": transport(FaMoneyBillWave),
  cycling: transport(FaBicycle),
  fuel: transport(FaGasPump),
  parking: transport(FaParking),
  "public-transport": transport(FaBus),
  "taxis-and-share-cars": transport(FaCar),
  "toll-roads": transport(FaRoad),

  "direct-credit": other(FaArrowDown),
  transfer: other(FaExchangeAlt),
};

export const getCategoryStyle = (id: string): CategoryStyle =>
  styles[id] ?? other(FaQuestion);
