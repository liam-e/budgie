import Image from "next/image";
import Link from "next/link";

const Logo = () => (
  <Link
    href="/"
    aria-label="Budgie home"
    className="inline-flex items-center gap-2"
  >
    <Image src="/icon.svg" alt="" width={44} height={44} unoptimized />
    <span className="hidden font-display text-2xl sm:inline">Budgie</span>
  </Link>
);

export default Logo;
