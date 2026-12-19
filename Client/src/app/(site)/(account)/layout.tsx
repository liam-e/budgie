import { Suspense, type ReactNode } from "react";
import AuthGate from "@/components/AuthGate";
import Loading from "@/components/Loading";

const AccountLayout = ({ children }: { children: ReactNode }) => (
  <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
    <AuthGate>
      <Suspense fallback={<Loading />}>{children}</Suspense>
    </AuthGate>
  </div>
);

export default AccountLayout;
