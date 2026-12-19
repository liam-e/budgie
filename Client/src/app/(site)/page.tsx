import Budgie from "@/components/Budgie";
import LinkButton from "@/components/LinkButton";
import RedirectIfSignedIn from "@/components/RedirectIfSignedIn";

// Each of these must stay true. Check the code before changing one.
const promises = [
  {
    heading: "It won’t ask for your bank login",
    body: "Upload a CSV, type transactions in, or connect your bank with a key that you can cancel at any time.",
  },
  {
    heading: "Nobody is listening in",
    body: "There are no ads, no analytics and no scripts from other companies on any page.",
  },
  {
    heading: "You can check",
    body: "All of the code is public, so you don’t have to take a bird’s word for it.",
  },
];

const HomePage = () => (
  <>
    <RedirectIfSignedIn />
    <div className="mx-auto flex max-w-6xl flex-col justify-between gap-x-8 px-4 sm:px-6 md:flex-row md:items-end">
      <div className="py-14 md:py-20">
        <h1 className="text-5xl lg:text-7xl">
          The budgie that doesn&rsquo;t talk
        </h1>
        <p className="mb-8 mt-5 max-w-lg text-xl">
          Track your spending, set limits and see what&rsquo;s left, without
          telling anyone else about it.
        </p>
        <div className="flex flex-wrap gap-4">
          <LinkButton href="/register">Create account</LinkButton>
          <LinkButton href="/privacy" color="white">
            See what it stores
          </LinkButton>
        </div>
      </div>
      <Budgie size={400} mood="quiet" className="hidden md:block" />
      <Budgie size={220} mood="quiet" className="ml-auto md:hidden" />
    </div>

    {/* The budgie's perch */}
    <div className="border-t-[6px] bg-lime">
      <ul className="mx-auto grid max-w-6xl gap-x-10 gap-y-8 px-4 pb-14 pt-24 sm:px-6 md:grid-cols-3">
        {promises.map(({ heading, body }) => (
          <li key={heading}>
            <h2 className="text-xl">{heading}</h2>
            <p className="mt-2">{body}</p>
          </li>
        ))}
      </ul>
    </div>

    <div className="border-t-3 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-3xl">It&rsquo;s good with money, too</h2>
        <p className="mt-4 max-w-2xl text-lg">
          Sort spending into categories, compare weeks, months, quarters or
          years, and give any category a limit.
        </p>
      </div>
    </div>
  </>
);

export default HomePage;
