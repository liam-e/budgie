import Link from "next/link";
import { FaDatabase, FaUpload } from "react-icons/fa";
import { FaPenToSquare } from "react-icons/fa6";
import Budgie from "@/components/Budgie";
import TextLink from "@/components/TextLink";

const options = [
  {
    href: "/upload-csv",
    icon: FaUpload,
    heading: "Upload a CSV",
    text: "Export a file from your bank, so that Budgie never needs your login.",
  },
  {
    href: "/connect-bank",
    icon: FaDatabase,
    heading: "Connect a bank",
    text: "Get your history automatically from Kiwibank and other New Zealand banks, or from Up.",
  },
  {
    href: "/add-transaction",
    icon: FaPenToSquare,
    heading: "Type one in",
    text: "For cash, or if you'd rather choose what Budgie knows.",
  },
] as const;

const AddDataPage = () => (
  <>
    <div className="flex items-end justify-between gap-4">
      <h1 className="pb-8 text-3xl sm:text-4xl">Add data</h1>
      <Budgie size={130} mood="quiet" className="mr-6" />
    </div>
    <ul className="panel grid divide-y-3 md:grid-cols-3 md:divide-x-3 md:divide-y-0">
      {options.map(({ href, icon: Icon, heading, text }) => (
        <li key={href}>
          <Link href={href} className="block h-full p-6 pt-12 hover:bg-lime">
            <Icon size={28} aria-hidden="true" />
            <h2 className="mb-2 mt-4 text-xl">{heading}</h2>
            <p>{text}</p>
          </Link>
        </li>
      ))}
    </ul>
    <p className="mt-8">
      <TextLink href="/privacy">See what Budgie stores</TextLink>
    </p>
  </>
);

export default AddDataPage;
