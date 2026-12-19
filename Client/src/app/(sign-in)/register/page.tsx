import type { Metadata } from "next";
import Logo from "@/components/Logo";
import PerchedPanel from "@/components/PerchedPanel";
import RegisterForm from "@/forms/RegisterForm";

export const metadata: Metadata = { title: "Create account" };

const RegisterPage = () => (
  <main className="px-4 py-8 sm:px-6">
    <Logo />
    <PerchedPanel title="Create account">
      <RegisterForm />
    </PerchedPanel>
  </main>
);

export default RegisterPage;
