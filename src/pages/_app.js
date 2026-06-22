import "@/styles/globals.css";
import Navbar from "@/components/Navbar";
import { useRouter } from "next/router";
import { SessionProvider } from "next-auth/react";
import { Toaster } from "react-hot-toast";

export default function App({ Component, pageProps: { session, ...pageProps } }) {
  const router = useRouter();
  
  const hideNavbar = Component.noNavbar === true || router.pathname === "/404" || router.pathname === "/_error";

  return (
    <SessionProvider session={session}>
      {!hideNavbar && <Navbar />}
      <Component {...pageProps} />
      <Toaster 
        position="top-right" 
        toastOptions={{
          style: {
            background: "#1e1e24",
            color: "#fff",
            borderRadius: "8px",
            border: "1px solid #333"
          }
        }}
      />
    </SessionProvider>
  );
}

