import dbConnect from "@/lib/mongodb";
import Product from "@/models/Product";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";

export default async function handler(req, res) {
  await dbConnect();

  const { method } = req;

  switch (method) {
    case "GET":
      try {
        const products = await Product.find({}).sort({ createdAt: -1 });
        const formattedProducts = products.map(p => p.toJSON());
        res.status(200).json(formattedProducts);
      } catch (error) {
        res.status(400).json({ success: false, error: error.message });
      }
      break;

    case "POST":
      try {
        const session = await getServerSession(req, res, authOptions);
        if (!session) {
          return res.status(401).json({ success: false, error: "Unauthorized. Please sign in." });
        }

        const product = await Product.create(req.body);
        res.status(201).json(product.toJSON());
      } catch (error) {
        res.status(400).json({ success: false, error: error.message });
      }
      break;

    default:
      res.setHeader("Allow", ["GET", "POST"]);
      res.status(455).end(`Method ${method} Not Allowed`);
  }
}
