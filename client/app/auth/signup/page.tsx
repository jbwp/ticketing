import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import SignupForm from "./signup-form";

export default function SignupPage() {
  return (
    <section className="flex justify-center items-center m-4 ">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Sign Up</CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <SignupForm />
        </CardContent>
      </Card>
    </section>
  );
}
