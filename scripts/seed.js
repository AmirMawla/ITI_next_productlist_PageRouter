const { loadEnvConfig } = require("@next/env");
const path = require("path");
const mongoose = require("mongoose");


const projectDir = path.resolve(__dirname, "..");
loadEnvConfig(projectDir);

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("Error: MONGODB_URI is not defined in .env.local");
  process.exit(1);
}

// Define Schema matching the Product model
const ProductSchema = new mongoose.Schema({
  title: String,
  description: String,
  category: String,
  price: Number,
  discountPercentage: Number,
  rating: Number,
  stock: Number,
  brand: String,
  images: [String],
  thumbnail: String,
  warrantyInformation: String,
  shippingInformation: String,
  returnPolicy: String,
}, { timestamps: true });

const Product = mongoose.models.Product || mongoose.model("Product", ProductSchema);

async function seed() {
  console.log("Connecting to MongoDB...");
  await mongoose.connect(MONGODB_URI);
  console.log("Connected successfully!");

  console.log("Fetching mock data from dummyjson...");
  const res = await fetch("https://dummyjson.com/products?limit=100");
  if (!res.ok) {
    throw new Error(`Failed to fetch mock products: ${res.statusText}`);
  }

  const data = await res.json();
  const rawProducts = data.products || [];
  console.log(`Fetched ${rawProducts.length} products.`);

  console.log("Clearing existing products in database...");
  await Product.deleteMany({});
  console.log("Cleared collection.");

  console.log("Formatting and seeding products...");
  const formattedProducts = rawProducts.map((p) => ({
    title: p.title,
    description: p.description,
    category: p.category,
    price: p.price,
    discountPercentage: p.discountPercentage,
    rating: p.rating,
    stock: p.stock,
    brand: p.brand || "",
    images: p.images || [],
    thumbnail: p.thumbnail || "",
    warrantyInformation: p.warrantyInformation || "No warranty information",
    shippingInformation: p.shippingInformation || "Standard shipping information",
    returnPolicy: p.returnPolicy || "30 days return policy",
  }));

  const inserted = await Product.insertMany(formattedProducts);
  console.log(`Successfully seeded ${inserted.length} products to database!`);
}

seed()
  .catch((err) => {
    console.error("Seeding failed with error:", err);
  })
  .finally(() => {
    mongoose.connection.close();
    process.exit(0);
  });
