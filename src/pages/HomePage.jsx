import { useState } from "react";
import data from "../data/demo.json";
import Hero from "../components/Hero";
import WhatIsRag from "../components/WhatIsRag";
import Demo from "../components/Demo";
import Pipeline from "../components/Pipeline";
import VectorDb from "../components/VectorDb";
import Recap from "../components/Recap";
import Questions from "../components/Questions";

export default function HomePage() {
  // The selected question is shared by the demo, pipeline and vector map.
  const [selected, setSelected] = useState(0);

  return (
    <main id="top">
      <Hero data={data} />
      <WhatIsRag />
      <Demo data={data} selected={selected} onSelect={setSelected} />
      <Pipeline data={data} selected={selected} onSelect={setSelected} />
      <VectorDb data={data} selected={selected} onSelect={setSelected} />
      <Recap data={data} />
      <Questions />
    </main>
  );
}
