import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import SigninForm from "./signin-form";

export default function SigninPage() {
  return (
    <section className="flex justify-center items-center m-4 ">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Sign In</CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <SigninForm />
        </CardContent>
      </Card>
    </section>
  );
}
