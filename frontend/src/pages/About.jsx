import paintersImage from "../assets/painters.PNG";
import "./About.css";

function About() {
  return (
    <section className="about-page">
      <h1>About Melon Paints</h1>

      <div className="about-content">
        <img src={paintersImage} alt="Melon Paints painters at work" />

        <div className="about-text">
          <h2>Who We Are</h2>
          <p>
            Melon Paints is a painting company that helps homeowners,
            decorators and contractors bring colour into their spaces. We
            offer professional painting work and also supply quality paints
            and home interior materials.
          </p>

          <h2>What We Offer</h2>
          <p>
            Our online store stocks paints, rollers, brushes, wallpaper,
            marble, carpet and other home interior design and decoration
            supplies, all available to order from home.
          </p>

          <h2>Our Promise</h2>
          <p>
            Colour Your World. We are committed to quality products, fair
            prices and service you can trust.
          </p>
        </div>
      </div>
    </section>
  );
}

export default About;