import type { Metadata } from "next";
import Budgie from "@/components/Budgie";

export const metadata: Metadata = { title: "Privacy" };

// This describes what the code does. Change it whenever the code changes what it keeps or sends.
const stored = [
  {
    what: "Your name and email",
    how: "Kept on Budgie’s server, and in your browser until you log out.",
  },
  {
    what: "Your password",
    how: "Never kept as you typed it. The server stores a bcrypt hash, which can check a password but can’t be turned back into one.",
  },
  {
    what: "Transactions you upload or type in",
    how: "Kept on Budgie’s server, with their categories and your budget limits. Only your account can open them. You can delete any transaction or limit. The balance column of a CSV is ignored.",
  },
  {
    what: "Transactions from a connected bank",
    how: "Never stored or logged. From Up, they go straight to your browser. From a New Zealand bank, they pass through Budgie’s server on the way, because Akahu doesn’t accept requests from browsers.",
  },
  {
    what: "Categories you choose for bank transactions",
    how: "Kept on Budgie’s server with the bank’s reference number for each, but not its date, amount or description. Deleting the bank’s key deletes them too.",
  },
  {
    what: "The key to a connected bank",
    how: "Encrypted before it’s stored, and sent back only to your browser, to fetch your transactions. You can delete it here, or cancel it with your bank.",
  },
];

const limits = [
  "New Zealand banks are connected through Akahu, a separate company that’s accredited for open banking. It keeps its own copy of your transactions.",
  "The person who runs Budgie’s server could read the transactions stored there. They aren’t encrypted the way bank keys are.",
  "Deleting your account, from the account menu, deletes everything above at once. It can’t delete copies held by Akahu or your bank, or in a backup of the server.",
];

const PrivacyPage = () => (
  <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
    <div className="flex items-end justify-between gap-6">
      <div className="pb-8">
        <h1 className="text-4xl sm:text-5xl">What Budgie knows</h1>
        <p className="mt-4 max-w-xl text-lg">
          Budgie never asks for your bank login. It has no ads, analytics or
          scripts from other companies. This is everything it keeps.
        </p>
      </div>
      <Budgie size={190} mood="quiet" className="hidden sm:block" />
    </div>

    <dl className="panel">
      {stored.map(({ what, how }) => (
        <div
          key={what}
          className="grid gap-x-8 gap-y-1 border-b-3 p-5 last:border-b-0 sm:grid-cols-[14rem_1fr] sm:p-6 sm:pr-24"
        >
          <dt className="font-extrabold">{what}</dt>
          <dd>{how}</dd>
        </div>
      ))}
    </dl>

    <h2 className="mb-4 mt-12 text-2xl">What it can&rsquo;t promise</h2>
    <ul className="max-w-2xl list-disc space-y-2 pl-5">
      {limits.map((limit) => (
        <li key={limit}>{limit}</li>
      ))}
    </ul>

    <h2 className="mb-4 mt-12 text-2xl">Check it yourself</h2>
    <p className="max-w-2xl">
      All of the code is public, under the MIT licence:{" "}
      <a className="link" href="https://github.com/liam-e/budgie">
        github.com/liam-e/budgie
      </a>
    </p>
  </div>
);

export default PrivacyPage;
