import styles from "./home-hero.module.css";

export default function HomeHero() {
  return (
    <section className={styles.hero}>
      <a href="#shop" className={styles.banner}>
        <img
          src="/banners/home-hero.webp"
          alt="Explore Haier Premium Home Appliances"
          fetchPriority="high"
        />
      </a>
    </section>
  );
}

