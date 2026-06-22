import Head from "next/head";
import Link from "next/link";
import styles from "@/styles/Home.module.css";

export async function getServerSideProps() {
  try {
    const res = await fetch("https://dummyjson.com/quotes/random");
    if (!res.ok) throw new Error("Failed to fetch quote");
    const quoteData = await res.json();
    return {
      props: {
        quote: quoteData,
      },
    };
  } catch (error) {
    console.error("Error fetching quote:", error);
    return {
      props: {
        quote: {
          quote: "Quality is not an act, it is a habit.",
          author: "Aristotle",
        },
      },
    };
  }
}

export default function Home({ quote }) {
  return (
    <>
      <Head>
        <title>Mawla Store - Curated Quality Essentials</title>
        <meta name="description" content="Discover premium products at Mawla Store. Fast search, intuitive filtering, and static rendering for a premium experience." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <div className={styles.heroContainer}>
        <header className={styles.heroContent}>
          <div className={styles.badge}>NEW ARRIVALS</div>
          <h1 className={styles.title}>
            Mawla Store <br />
            <span className={styles.primaryText}>modern lifestyles.</span>
          </h1>
          <p className={styles.subtitle}>
            Explore our collections from electronics to apparel and find exactly what you need.
          </p>
          
          <div className={styles.actions}>
            <Link href="/products" className={styles.primaryBtn}>
              Browse Collection
            </Link>
            <a href="#features" className={styles.secondaryBtn}>
              Our Features
            </a>
          </div>

          {quote && (
            <div style={{ display: "flex", justifyContent: "center" }}>
              <div className={styles.quoteContainer}>
                <p className={styles.quoteText}>"{quote.quote}"</p>
                <p className={styles.quoteAuthor}>— {quote.author}</p>
              </div>
            </div>
          )}
        </header>
      </div>
    </>
  );
}

