import estateAfter from "@/assets/estate-after.png.asset.json";
import estateBefore from "@/assets/estate-before.png.asset.json";

export const PHONE_DISPLAY = "(214) 892-4410";
export const PHONE_HREF = "tel:+12148924410";

const u = (id: string, w: number) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export const PHOTOS = {
  hero: u("1600585154340-be6161a56a0c", 2400),
  before: estateBefore.url,
  after: estateAfter.url,
  replacement: u("1635424710928-0544e8512eae", 1400),
  metal: u("1600047509807-ba8f99d2cdde", 1000),
  storm: u("1605276374104-dee2a0ed3cd6", 1000),
  copper: u("1625602812206-5ec545ca1231", 1000),
};

export type RoofColor = {
  name: string;
  hex: string;
  origin: "US" | "UK" | "US & UK";
  material: string;
  wind: number;
  lifespan: number;
  reflectivity: number;
};

export const ROOF_COLORS: RoofColor[] = [
  {
    name: "Obsidian Matte Black",
    hex: "#18181B",
    origin: "US & UK",
    material: "Designer Architectural Shingle",
    wind: 130,
    lifespan: 50,
    reflectivity: 5,
  },
  {
    name: "Charcoal Slate Grey",
    hex: "#334155",
    origin: "US & UK",
    material: "Synthetic Slate",
    wind: 150,
    lifespan: 50,
    reflectivity: 9,
  },
  {
    name: "Weathered Wood / Driftwood",
    hex: "#6B5B4B",
    origin: "US",
    material: "Architectural Shingle",
    wind: 130,
    lifespan: 40,
    reflectivity: 14,
  },
  {
    name: "Colonial Slate Blue",
    hex: "#3B4D61",
    origin: "US",
    material: "Natural Vermont Slate",
    wind: 150,
    lifespan: 100,
    reflectivity: 12,
  },
  {
    name: "Heritage Terracotta",
    hex: "#9A3412",
    origin: "US & UK",
    material: "Kiln-Fired Clay Tile",
    wind: 150,
    lifespan: 75,
    reflectivity: 22,
  },
  {
    name: "Aged Copper Patina",
    hex: "#2E6F65",
    origin: "US & UK",
    material: "Standing Seam Copper",
    wind: 160,
    lifespan: 80,
    reflectivity: 25,
  },
  {
    name: "Brushed Dark Bronze",
    hex: "#4A3728",
    origin: "US",
    material: "Standing Seam Metal",
    wind: 160,
    lifespan: 60,
    reflectivity: 10,
  },
  {
    name: "Cotswold Warm Taupe",
    hex: "#8C7A6B",
    origin: "UK",
    material: "Reconstituted Stone Slate",
    wind: 140,
    lifespan: 60,
    reflectivity: 27,
  },
  {
    name: "British Heritage Moss Green",
    hex: "#2D3B32",
    origin: "UK",
    material: "Welsh Slate Blend",
    wind: 140,
    lifespan: 100,
    reflectivity: 11,
  },
  {
    name: "Nantucket Silver Grey",
    hex: "#71717A",
    origin: "US",
    material: "Cedar-Profile Composite",
    wind: 130,
    lifespan: 50,
    reflectivity: 35,
  },
];

export const NAV_LINKS = [
  { label: "3D Roof Studio", href: "#studio" },
  { label: "Before & After", href: "#before-after" },
  { label: "Systems", href: "#systems" },
  { label: "Cost Estimator", href: "#estimator" },
  { label: "Reviews", href: "#reviews" },
];
