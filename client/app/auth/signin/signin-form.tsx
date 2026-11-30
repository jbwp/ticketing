"use client";

import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import useRequest from "@/hooks/use-request";
import { useRouter } from "next/navigation";

export default function SigninForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();
  const { doRequest, errors, loading } = useRequest(
    "/api/users/signin",
    "POST",
  );

  const onSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSuccess(false);
    await doRequest(
      { email, password },
      {
        onSuccess: () => {
          setSuccess(true);
          setEmail("");
          setPassword("");
          router.push("/");
          router.refresh();
        },
      },
    );
  };

  return (
    <form className="space-y-5" onSubmit={onSubmit}>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </div>
      {errors?.map((error) => (
        <p key={error.field ?? error.message} className="text-sm text-red-600">
          {error.message}
        </p>
      ))}
      {success ? (
        <p className="text-sm text-green-600">Signin successful</p>
      ) : null}
      <SigninButton pending={loading} success={success} />
    </form>
  );
}

const SigninButton = ({
  pending,
  success,
}: {
  pending: boolean;
  success: boolean;
}) => {
  return (
    <Button type="submit" className="w-full mt-10" disabled={pending}>
      {pending ? "Signing in..." : success ? "Signin successful" : "Sign In"}
    </Button>
  );
};
