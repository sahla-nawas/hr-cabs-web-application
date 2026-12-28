import Link from "next/link";
import { redirect } from "next/navigation";
import ProfileForm from "./ProfileForm";
import LogoutButton from "@/app/components/LogoutButton";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function CustomerAccountPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (session.role !== "CUSTOMER") {
    redirect("/");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { name: true, email: true },
  });

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-[#fffdf6] px-6 py-10 text-[#172522]">
      <div className="mx-auto max-w-3xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e7e1d6] pb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8a4a16]">
              Customer account
            </p>
            <h1 className="mt-2 text-3xl font-black">My Profile</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/customer"
              className="rounded-xl border border-[#d8ddd5] px-4 py-2 text-sm font-bold hover:bg-white"
            >
              Back to vehicles
            </Link>
            <LogoutButton destination="/login" />
          </div>
        </header>

        <section className="mt-8 rounded-2xl border border-[#e7e1d6] bg-white p-6 sm:p-8">
          <h2 className="text-xl font-black">Personal information</h2>
          <p className="mt-1 text-sm text-[#64716c]">
            Update the name and email address associated with your account.
          </p>
          <ProfileForm initialProfile={user} />
        </section>
      </div>
    </main>
  );
}
