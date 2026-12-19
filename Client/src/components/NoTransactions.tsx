import LinkButton from "./LinkButton";
import PerchedPanel from "./PerchedPanel";

const NoTransactions = () => (
  <PerchedPanel title="No transactions yet" mood="asleep">
    <p className="mb-6">
      Add some, and this page will show what came in and where it went.
    </p>
    <LinkButton href="/add-data">Add data</LinkButton>
  </PerchedPanel>
);

export default NoTransactions;
