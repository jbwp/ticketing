"use client";
import useRequest from "@/hooks/use-request";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
export default function SignoutPage() {
  const router = useRouter();
  const { doRequest, errors, loading } = useRequest(
    "/api/users/signout",
    "POST",
  );
  useEffect(() => {
    setTimeout(() => {
      doRequest(
        {},
        {
          onSuccess: () => {
            router.push("/");
            router.refresh();
          },
          onError: (error) => {
            console.log(error);
            router.refresh();
          },
        },
      );
    }, 2000);
  }, [doRequest, router]);
  return (
    <div className="space-y-4 p-4">
      <p className="text-2xl font-bold text-center" style={{ color: "red" }}>
        Signing out...
      </p>
    </div>
  );
}
