import Header from "@/components/Header";
import HeroSlider from "@/components/HeroSlider";
import DealsSection from "@/components/DealsSection";
import ProductsSection from "@/components/ProductsSection";
import TrustSection from "@/components/TrustSection";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <>
      <Header />

      <main>
        <HeroSlider />
        <DealsSection />
        <ProductsSection />
        <TrustSection />
      </main>

      <Footer />
    </>
  );
}