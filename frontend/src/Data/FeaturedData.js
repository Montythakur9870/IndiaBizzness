import { 
  Tractor, Truck, Package, Bot, FlaskConical, Pill, Hammer, 
  FileText, Recycle, Printer, Scissors, Axe, Wrench, 
  Factory, Briefcase, Hotel, Building2 
} from 'lucide-react';

// --- DATA GENERATOR ---
const generateProducts = (categoryName, startImg) => {
  return Array(9).fill(null).map((_, i) => ({
    id: i,
    name: `Used ${categoryName} Model ${2022 + i}`,
    price: `₹ ${2.5 + (i * 0.75)} Lakh`,
    location: i % 2 === 0 ? "New Delhi" : "Mumbai",
    image: `https://s.alicdn.com/@sc04/kf/H1bf7d315eb9c439aa1458aaec7ac95a18.jpg_350x350.jpg`,
    verified: i % 3 === 0 
  }));
};

export const machineryData = [
  // 🔥 CHANGE: Simply pass the component name (Tractor), NOT <Tractor />
  { label: "Agricultural", icon: Tractor, products: generateProducts("Tractor", "...") },
  { label: "Construction", icon: Truck, products: generateProducts("JCB", "...") },
  { label: "Food Processing", icon: Package, products: generateProducts("Bakery Unit", "...") },
  { label: "Robots/Automation", icon: Bot, products: generateProducts("Robot", "...") },
  { label: "Chemical Industry", icon: FlaskConical, products: generateProducts("Reactor", "...") },
  { label: "Pharma Machinery", icon: Pill, products: generateProducts("Tablet Press", "...") },
  { label: "Metal Processing", icon: Hammer, products: generateProducts("Lathe", "...") },
  { label: "Packaging", icon: Package, products: generateProducts("Packager", "...") },
  { label: "Paper/Corrugated", icon: FileText, products: generateProducts("Paper Cutter", "...") },
  { label: "Plastic Processing", icon: Recycle, products: generateProducts("Molding", "...") },
  { label: "Printing", icon: Printer, products: generateProducts("Offset", "...") },
  { label: "Textile", icon: Scissors, products: generateProducts("Loom", "...") },
  { label: "Woodworking", icon: Axe, products: generateProducts("Saw", "...") },
  { label: "Machine Tools", icon: Wrench, products: generateProducts("Drill", "...") },
];

export const b2bData = [
  { label: "Industrial Plants", icon: Factory, products: generateProducts("Factory", "...") },
  { label: "Business For Sale", icon: Briefcase, products: generateProducts("Business", "...") },
  { label: "Hotels & Restaurants", icon: Hotel, products: generateProducts("Hotel", "...") },
  { label: "Commercial Prop", icon: Building2, products: generateProducts("Office", "...") },
];