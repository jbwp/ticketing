import axios from "axios";
import { Suspense } from "react";
import { cookies, headers } from "next/headers";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function LandingPage() {
  return (
    <section className="container mx-auto p-4 flex flex-col justify-top items-center h-screen">
      <Card>
        <CardHeader>
          <CardTitle>Welcome to the landing page</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<p>Loading session...</p>}>
            <SessionStatus />
          </Suspense>
        </CardContent>
      </Card>
    </section>
  );
}

async function SessionStatus() {
  const request = await headers();
  // console.log("request headers:", Object.fromEntries(request.entries()));
  // console.log("request cookie:", request.get("cookie"));
  const cookieStore = await cookies(); // get the session cookie from the browser
  const session = cookieStore.get("session")?.value;
  await new Promise((resolve) => setTimeout(resolve, 2000));
  // const response = await fetch("http://auth-srv:3000/api/users/currentuser", {
  //   cache: "no-store",
  //   headers: session ? { cookie: `session=${session}` } : {},
  // });
  const { data } = await axios.get(
    "http://ingress-nginx-controller.ingress-nginx.svc.cluster.local/api/users/currentuser",
    // {
    //   headers: {
    //     Host: "ticketing.dev",
    //     ...(session ? { cookie: `session=${session}` } : {}),
    //   },
    // },
    {
      headers: Object.fromEntries(
        request.entries(),
      ) /* z całej listy wywołanie używa 2 tych powyżej */,
    },
  );
  console.log("data:", data);

  return (
    <p>
      {data.currentUser
        ? "You are signed in"
        : "This is the landing page of the application"}
    </p>
  );
}
