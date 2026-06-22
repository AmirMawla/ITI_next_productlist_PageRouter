import { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import toast from "react-hot-toast";
import styles from "@/styles/product-detail.module.css";
import dbConnect from "@/lib/mongodb";
import Product from "@/models/Product";
import ProductForm from "@/components/ProductForm";

export async function getStaticPaths() {
  try {
    return {
      paths: [],
      fallback: "blocking",
    };
  } catch (error) {
    console.error("Error generating static paths:", error);
    return {
      paths: [],
      fallback: "blocking",
    };
  }
}

export async function getStaticProps({ params }) {
  const { id } = params;
  try {
    await dbConnect();
    const productObj = await Product.findById(id);
    if (!productObj) {
      return { notFound: true };
    }
    const product = productObj.toJSON();
    if (product.createdAt) product.createdAt = product.createdAt.toISOString();
    if (product.updatedAt) product.updatedAt = product.updatedAt.toISOString();

    return {
      props: {
        product,
      },
      revalidate: 10,
    };
  } catch (error) {
    console.error(`Error fetching product ID ${id}:`, error);
    return {
      notFound: true,
    };
  }
}

export default function ProductDetailPage({ product: initialProduct }) {
  const { data: session } = useSession();
  const router = useRouter();

  const [product, setProduct] = useState(initialProduct);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    title,
    description,
    category,
    price,
    discountPercentage,
    rating,
    stock,
    brand,
    images,
    thumbnail,
    warrantyInformation,
    shippingInformation,
    returnPolicy,
  } = product;

  const productImages = images && images.length > 0 ? images : [thumbnail];
  const [activeImage, setActiveImage] = useState(productImages[0]);

  const renderStars = (ratingVal) => {
    const rounded = Math.round(ratingVal);
    return (
      <div className={styles.stars}>
        {Array.from({ length: 5 }, (_, i) => (
          <span 
            key={i} 
            className={i < rounded ? styles.starFilled : styles.starEmpty}
          >
            ★
          </span>
        ))}
        <span className={styles.ratingLabel}>{ratingVal.toFixed(1)} / 5.0</span>
      </div>
    );
  };

  const originalPrice = discountPercentage
    ? (price / (1 - discountPercentage / 100)).toFixed(2)
    : null;

  const handleEditSuccess = (updatedProduct) => {
    setProduct(updatedProduct);
    setShowEditModal(false);
    router.replace(router.asPath);
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    setIsDeleting(true);
    const toastId = toast.loading("Deleting product...");

    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete product");
      }

      toast.success("Product deleted successfully!", { id: toastId });
      router.push("/products");
    } catch (err) {
      toast.error(err.message, { id: toastId });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <Head>
        <title>{`${title} | Mawla Store`}</title>
        <meta name="description" content={description} />
      </Head>

      <div className={styles.pageWrapper}>
        <div className={styles.container}>
          <Link href="/products" className={styles.backButton}>
            ← Back to Catalog
          </Link>

          <section className={styles.productSection}>
            <div className={styles.galleryColumn}>
              <div className={styles.mainImageWrapper}>
                <img src={activeImage} alt={title} className={styles.mainImage} />
              </div>
              {productImages.length > 1 && (
                <div className={styles.thumbnailsGrid}>
                  {productImages.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(img)}
                      className={`${styles.thumbnailBtn} ${
                        activeImage === img ? styles.thumbnailBtnActive : ""
                      }`}
                    >
                      <img src={img} alt={`${title} preview ${idx}`} className={styles.thumbnailImg} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className={styles.infoColumn}>
              <div className={styles.metaRow}>
                <span className={styles.categoryTag}>{category}</span>
                {brand && <span className={styles.brandTag}>Brand: {brand}</span>}
              </div>

              <h1 className={styles.title}>{title}</h1>
              
              <div className={styles.ratingBlock}>
                {renderStars(rating)}
              </div>

              <div className={styles.pricingBlock}>
                <div className={styles.priceRow}>
                  <span className={styles.price}>${price.toFixed(2)}</span>
                  {originalPrice && (
                    <span className={styles.originalPrice}>${originalPrice}</span>
                  )}
                </div>
                {discountPercentage > 0 && (
                  <span className={styles.savingsTag}>
                    Save {Math.round(discountPercentage)}% instantly
                  </span>
                )}
              </div>

              <p className={styles.description}>{description}</p>

              <div className={styles.stockBlock}>
                <span className={styles.stockLabel}>Availability:</span>
                <span
                  className={`${styles.stockValue} ${
                    stock > 10 ? styles.stockIn : styles.stockLow
                  }`}
                >
                  {stock > 0 ? `${stock} left in stock` : "Out of stock"}
                </span>
              </div>

              <div className={styles.specsGrid}>
                {warrantyInformation && (
                  <div className={styles.specCard}>
                    <span className={styles.specIcon}>🛡️</span>
                    <div>
                      <h4>Warranty</h4>
                      <p>{warrantyInformation}</p>
                    </div>
                  </div>
                )}
                {shippingInformation && (
                  <div className={styles.specCard}>
                    <span className={styles.specIcon}>🚚</span>
                    <div>
                      <h4>Shipping Info</h4>
                      <p>{shippingInformation}</p>
                    </div>
                  </div>
                )}
                {returnPolicy && (
                  <div className={styles.specCard}>
                    <span className={styles.specIcon}>🔄</span>
                    <div>
                      <h4>Return Policy</h4>
                      <p>{returnPolicy}</p>
                    </div>
                  </div>
                )}
              </div>

              <button 
                className={styles.addToCartBtn}
                disabled={stock === 0}
              >
                {stock > 0 ? "Order Now" : "Out of stock"}
              </button>

              {session && (
                <div className={styles.adminActions}>
                  <button onClick={() => setShowEditModal(true)} className={styles.editBtn}>
                    Edit Product
                  </button>
                  <button onClick={handleDelete} disabled={isDeleting} className={styles.deleteBtn}>
                    {isDeleting ? "Deleting..." : "Delete Product"}
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {showEditModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <ProductForm
              mode="edit"
              initialData={product}
              onSubmitSuccess={handleEditSuccess}
              onCancel={() => setShowEditModal(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}
