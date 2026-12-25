import { MyComposition } from "./Composition";
import { MoneyComposition } from "./MoneyShort";
import { MoneyComposition2 } from "./MoneyShort2";
import { ExplainerComposition } from "./Explainer";
import { ToonComposition } from "./Toon";
import { ToonProComposition } from "./ToonPro";
import "./ToonXmas";
import "./ToonKit";
import "./ToonActs";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <MoneyComposition />
      <MoneyComposition2 />
      <ExplainerComposition />
      <ToonComposition />
      <ToonProComposition />
    </>
  );
};
