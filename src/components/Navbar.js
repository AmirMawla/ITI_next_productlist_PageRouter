import Link from "next/link";
import { useRouter } from "next/router";
import { useSession, signIn, signOut } from "next-auth/react";
import toast from "react-hot-toast";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const router = useRouter();
  const { data: session, status } = useSession();

  const handleSignIn = async () => {
    try {
      await signIn();
    } catch (err) {
      toast.error("Failed to initiate sign in");
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut({ redirect: false });
      toast.success("Successfully signed out!");
    } catch (err) {
      toast.error("Failed to sign out");
    }
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.container}>
        <Link href="/" className={styles.logo}>
          MAWLA<span className={styles.logoDot}>.</span>
        </Link>
        <div className={styles.navLinks}>
          <Link
            href="/"
            className={`${styles.navLink} ${router.pathname === "/" ? styles.active : ""}`}
          >
            Home
          </Link>
          <Link
            href="/products"
            className={`${styles.navLink} ${router.pathname.startsWith("/products") ? styles.active : ""}`}
          >
            Products
          </Link>
          {session && (
            <div className={styles.userInfo}>
              <span className={styles.username}>Hi, {session.user.name || session.user.email}</span>
              <button onClick={handleSignOut} className={styles.authBtn} style={{ background: "#ef4444", color: "#fff" }}>
                Sign Out
              </button>
            </div>
          )}
          {!session && status !== "loading" && (
            <button onClick={handleSignIn} className={styles.authBtn}>
              Sign In
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}

