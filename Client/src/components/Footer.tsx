import TextLink from "./TextLink";

const Footer = () => (
  <footer className="border-t-3 bg-white">
    <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-x-6 gap-y-2 px-4 py-5 text-sm sm:px-6">
      <span>&copy; 2026 Budgie</span>
      <span className="flex gap-6">
        <TextLink href="/privacy">Privacy</TextLink>
        <a className="link" href="https://github.com/liam-e/budgie">
          Source code
        </a>
      </span>
    </div>
  </footer>
);

export default Footer;
