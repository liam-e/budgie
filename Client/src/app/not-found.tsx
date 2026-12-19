import LinkButton from "@/components/LinkButton";
import PerchedPanel from "@/components/PerchedPanel";

const NotFoundPage = () => (
  <main className="px-4 py-10">
    <PerchedPanel title="Nothing at this address" mood="worried">
      <p className="mb-6">
        The page may have moved, or the link may have a typo.
      </p>
      <LinkButton href="/">Go to home page</LinkButton>
    </PerchedPanel>
  </main>
);

export default NotFoundPage;
