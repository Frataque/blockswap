import { createRoot } from "react-dom/client";
import { Variants, Blockswap } from "../src/index.ts";

const css = `
*{box-sizing:border-box}body{margin:0;font-family:Inter,-apple-system,system-ui,sans-serif;color:#111;background:#fafaf7}
nav{display:flex;justify-content:space-between;align-items:center;padding:20px 64px;border-bottom:1px solid #eee;background:#fff}
nav b{font-size:20px;letter-spacing:-.02em}nav span{margin-left:28px;color:#666;font-size:15px}
.hero{padding:84px 64px 64px;max-width:1000px}
.hero h1{font-size:60px;line-height:1.05;letter-spacing:-.03em;margin:0 0 20px;font-weight:700}
.hero p{font-size:20px;color:#555;max-width:560px;line-height:1.5;margin:0 0 32px}
.btn{display:inline-block;background:#111;color:#fff;padding:14px 26px;border-radius:999px;font-size:16px;font-weight:600}
.btn.alt{background:#e8541e}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;padding:0 64px 64px}
.card{background:#fff;border:1px solid #eee;border-radius:16px;padding:28px}
.card h3{margin:0 0 8px;font-size:20px}.card p{margin:0;color:#666;line-height:1.5}
.band{margin:0 64px;padding:36px;border-radius:20px;background:#111;color:#fff;font-size:28px;font-weight:600;letter-spacing:-.02em}
.band.warm{background:#f4e3d3;color:#3a1d0b}
`;
document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);

function App() {
  return (
    <>
      <nav><div><b>Atelier Nord</b><span>Shop</span><span>Journal</span><span>About</span></div><span>Cart (0)</span></nav>
      <section className="hero">
        <Variants id="hero-title" label="Hero title" initial="v2" options={[
          { name: "v1", label: "V1", description: "Original headline", node: <h1>Message d’absence activé.</h1> },
          { name: "v2", label: "V2", description: "Says what we sell", node: <h1>Des vêtements pour décrocher.</h1> },
          { name: "v3", label: "V3", description: "Adds the benefit", node: <h1>Décroche. Habille-toi pour le week-end.</h1> },
        ]} />
        <p>Des pièces simples, faites pour durer, pensées pour les week-ends où l’on ne répond à personne.</p>
        <Variants id="cta" label="Main button" initial="v2" options={[
          { name: "v1", label: "V1", description: "Generic call to action", node: <span className="btn">Learn more</span> },
          { name: "v2", label: "V2", description: "Concrete and warm", node: <span className="btn alt">Voir la collection →</span> },
          { name: "v3", label: "V3", description: "Adds urgency", node: <span className="btn alt">Je craque, voir la collection →</span> },
        ]} />
      </section>
      <div className="grid">
        {["Livraison offerte","Retours 30 jours","Fabriqué en Europe"].map(t=>(
          <div className="card" key={t}><h3>{t}</h3><p>Une promesse claire, sans astérisque.</p></div>))}
      </div>
      <Variants id="band" label="Bottom band" initial="v2" options={[
        { name: "v1", label: "V1", description: "Dark band", node: <div className="band">Inscris-toi à la newsletter</div> },
        { name: "v2", label: "V2", description: "Warm band with a reason", node: <div className="band warm">-10% sur ta première commande ✦</div> },
      ]} />
      <div style={{height:80}} />
      <Blockswap enabled locale="en" />
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
