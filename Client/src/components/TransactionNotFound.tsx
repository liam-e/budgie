import LinkButton from "./LinkButton";
import PerchedPanel from "./PerchedPanel";

const TransactionNotFound = () => (
  <PerchedPanel title="No such transaction" mood="worried">
    <p className="mb-6">It may have been deleted.</p>
    <LinkButton href="/transactions">View all transactions</LinkButton>
  </PerchedPanel>
);

export default TransactionNotFound;
