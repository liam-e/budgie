import type { Metadata } from "next";
import Logo from "@/components/Logo";
import PerchedPanel from "@/components/PerchedPanel";
import RedirectIfSignedIn from "@/components/RedirectIfSignedIn";
import LoginForm from "@/forms/LoginForm";

export const metadata: Metadata = { title: "Log in" };

const LoginPage = () => (
  <main className="px-4 py-8 sm:px-6">
    <RedirectIfSignedIn />
    <Logo />
    <PerchedPanel title="Log in">
      <LoginForm />
    </PerchedPanel>
  </main>
);

export default LoginPage;
