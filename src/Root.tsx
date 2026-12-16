import { MyComposition } from "./Composition";
import { MoneyComposition } from "./MoneyShort";
import { MoneyComposition2 } from "./MoneyShort2";
import { ExplainerComposition } from "./Explainer";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <MoneyComposition />
      <MoneyComposition2 />
      <ExplainerComposition />
    </>
  );
};
