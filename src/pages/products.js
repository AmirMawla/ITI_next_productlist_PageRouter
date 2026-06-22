import { useState, useDeferredValue, useMemo } from "react";
import Head from "next/head";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import ProductCard from "@/components/ProductCard";
import SearchBar from "@/components/SearchBar";
import SortDropdown from "@/components/SortDropdown";
import CategoryFilters from "@/components/CategoryFilters";
import ProductForm from "@/components/ProductForm";
import styles from "@/styles/products.module.css";
import dbConnect from "@/lib/mongodb";
import Product from "@/models/Product";


export async function getStaticProps() {
  try {
    await dbConnect();
    const products = await Product.find({}).sort({ createdAt: -1 });

    const initialProducts = products.map((p) => {
      const doc = p.toJSON();
      if (doc.createdAt) doc.createdAt = doc.createdAt.toISOString();
      if (doc.updatedAt) doc.updatedAt = doc.updatedAt.toISOString();
      return doc;
    });

    return {
      props: {
        initialProducts,
      },
      revalidate: 10, // ISR regeneration interval in seconds
    };
  } catch (error) {
    console.error("Error fetching products in getStaticProps:", error);
    return {
      props: {
        initialProducts: [],
      },
      revalidate: 10,
    };
  }
}

export default function ProductsPage({ initialProducts }) {
  const { data: session } = useSession();
  const router = useRouter();

  const [productsList, setProductsList] = useState(initialProducts);
  const [showFormModal, setShowFormModal] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("default");

  const categories = useMemo(() => {
    const list = productsList
      .map((p) => p.category?.trim())
      .filter(Boolean);
    const unique = [];
    const seen = new Set();
    for (const cat of list) {
      const lower = cat.toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        unique.push(cat);
      }
    }
    return ["all", ...unique];
  }, [productsList]);

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
  };

  const handleSortChange = (value) => {
    setSortBy(value);
  };

  const filteredProducts = useMemo(() => {
    let result = [...productsList];

    if (deferredSearchQuery.trim()) {
      const query = deferredSearchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.brand?.toLowerCase().includes(query)
      );
    }

    if (selectedCategory !== "all") {
      result = result.filter((p) => p.category?.trim().toLowerCase() === selectedCategory.toLowerCase());
    }


    if (sortBy === "price-asc") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating-desc") {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [productsList, deferredSearchQuery, selectedCategory, sortBy]);

  const handleAddProductSuccess = (newProduct) => {
    setProductsList((prev) => [newProduct, ...prev]);
    setShowFormModal(false);
    router.replace(router.asPath);
  };

  return (
    <>
      <Head>
        <title>Mawla Catalog - Premium Electronics, Apparel & More</title>
        <meta name="description" content="Browse our creative selection of top-tier products at Mawla Store, featuring real-time search and responsive layout." />
      </Head>

      <main className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.pageTitle}>Mawla Catalog</h1>
          <p className={styles.pageSubtitle}>
            Immersive shopping interface powered by advanced React 19 transition rendering.
          </p>
          {session && (
            <div style={{ marginTop: "1.5rem" }}>
              <button
                className={styles.addProductBtn}
                onClick={() => setShowFormModal(true)}
              >
                + Add Product
              </button>
            </div>
          )}
        </header>

        <section className={styles.toolbar}>
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            onClear={() => setSearchQuery("")}
          />
          <SortDropdown
            value={sortBy}
            onChange={handleSortChange}
          />
        </section>

        <CategoryFilters
          categories={categories}
          selectedCategory={selectedCategory}
          onSelect={handleCategorySelect}
        />

        <section className={styles.productsGridContainer}>
          {filteredProducts.length === 0 ? (
            <div className={styles.noResults}>
              <div className={styles.noResultsIcon}>🛍️</div>
              <h2>No products found</h2>
              <p>Try refining your search terms or selecting a different category filter.</p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  handleCategorySelect("all");
                  setSortBy("default");
                }}
                className={styles.resetFiltersBtn}
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className={styles.productsGrid}>
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>

        {showFormModal && (
          <div className={styles.modalOverlay}>
            <div className={styles.modalContent}>
              <ProductForm
                mode="add"
                onSubmitSuccess={handleAddProductSuccess}
                onCancel={() => setShowFormModal(false)}
              />
            </div>
          </div>
        )}
      </main>
    </>
  );
}
