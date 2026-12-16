import { MyComposition } from "./Composition";
import { MoneyComposition } from "./MoneyShort";
import { MoneyComposition2 } from "./MoneyShort2";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <MoneyComposition />
      <MoneyComposition2 />
    </>
  );
};
