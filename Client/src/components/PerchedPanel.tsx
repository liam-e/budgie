import type { ReactNode } from "react";
import Budgie, { type Mood } from "./Budgie";

interface PerchedPanelProps {
  title: string;
  mood?: Mood;
  children: ReactNode;
}

/** A page that does one thing, with the budgie sitting on its top edge. */
const PerchedPanel = ({ title, mood, children }: PerchedPanelProps) => (
  <div className="mx-auto w-full max-w-xl">
    <Budgie size={130} mood={mood} className="ml-auto mr-6" />
    <div className="panel p-6 pt-8 sm:p-8">
      <h1 className="mb-6 mr-24 text-2xl sm:text-3xl">{title}</h1>
      {children}
    </div>
  </div>
);

export default PerchedPanel;
