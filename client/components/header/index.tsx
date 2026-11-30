import Link from "next/link";
import type { CurrentUser } from "@/lib/current-user";

export default function Header({
  currentUser,
}: {
  currentUser: CurrentUser | null | undefined;
}) {
  return (
    <header className="flex justify-between items-center p-4 border-b-2 border-gray-300">
      <h1 className="text-2xl font-bold">
        {" "}
        <Link href="/">GitTix (Home) </Link>
      </h1>
      <nav>
        <ul className="flex gap-4">
          {currentUser ? (
            <>
              <li className="hover:text-blue-500 hover:underline">
                <Link href="/tickets/new">Sell tickets</Link>
              </li>
              <li className="hover:text-blue-500 hover:underline">
                <Link href="/orders">My orders</Link>
              </li>
              <li className="hover:text-blue-500 hover:underline">
                <Link href="/auth/signout">
                  Sign out ({currentUser?.email ?? null})
                </Link>
              </li>
            </>
          ) : (
            <>
              <li className="hover:text-blue-500 hover:underline">
                <Link href="/auth/signin">Sign in </Link>
              </li>
              <li className="hover:text-blue-500 hover:underline">
                <Link href="/auth/signup">Sign up </Link>
              </li>
            </>
          )}
        </ul>
      </nav>
    </header>
  );
}
