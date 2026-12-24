import { WishlistView } from "@/components/marketplace/wishlist-view";
import { Footer } from "@/components/site/Footer";
import { Navbar } from "@/components/site/Navbar";

export default function WishlistPage() {
  return (
    <main>
        <Navbar></Navbar>
      <WishlistView />
      <Footer></Footer>
    </main>
  );
}