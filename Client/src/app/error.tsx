"use client";

import LinkButton from "@/components/LinkButton";
import PerchedPanel from "@/components/PerchedPanel";

const ErrorPage = () => (
  <main className="px-4 py-10">
    <PerchedPanel title="Something broke" mood="worried">
      <p className="mb-6">
        This page couldn&rsquo;t be shown. Reload it, or start again from the
        home page.
      </p>
      <LinkButton href="/">Go to home page</LinkButton>
    </PerchedPanel>
  </main>
);

export default ErrorPage;
