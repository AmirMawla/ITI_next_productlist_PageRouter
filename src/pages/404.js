import Head from "next/head";
import Link from "next/link";
import styles from "@/styles/404.module.css";

export default function NotFoundPage() {
  return (
    <>
      <Head>
        <title>404 - Lost in Space | Mawla Store</title>
        <meta name="description" content="The page you are looking for does not exist." />
      </Head>
      
      <main className={styles.container}>
        <div className={styles.content}>
          <div className={styles.errorCode}>404</div>
          <h1 className={styles.title}>Page Not Found</h1>
          <p className={styles.subtitle}>
            The product category or page you are looking for does not exist or has been moved.
          </p>
          <Link href="/" className={styles.homeBtn}>
            Return Home
          </Link>
        </div>
      </main>
    </>
  );
}

// Custom property to hide Navbar on this page (checked in _app.js)
NotFoundPage.noNavbar = true;
