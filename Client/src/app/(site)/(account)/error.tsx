"use client";

import Button from "@/components/Button";
import PerchedPanel from "@/components/PerchedPanel";

const AccountError = ({ error }: { error: Error }) => (
  <PerchedPanel title="Couldn't load your data" mood="worried">
    <p className="mb-6">
      {error.message} Check your connection, then try again.
    </p>
    <Button onClick={() => window.location.reload()}>Try again</Button>
  </PerchedPanel>
);

export default AccountError;
