"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

function remainingSeconds(expiresAt: string | undefined) {
  if (!expiresAt) {
    return 0;
  }
  return Math.max(
    0,
    Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000),
  );
}

export default function ExpirationTimer({ expiresAt }: { expiresAt: string }) {
  const [remaining, setRemaining] = useState(() => remainingSeconds(expiresAt));

  useEffect(() => {
    const interval = setInterval(() => {
      setRemaining(remainingSeconds(expiresAt));
    }, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  return remaining > 0 ? <p>Expires in: {remaining} seconds</p> : <Expired />;
}
function Expired() {
  return (
    <div className="flex flex-col items-left justify-center">
      <p>Expired</p>
      <Button
        onClick={() => {
          window.location.reload();
        }}
      >
        Refresh
      </Button>
    </div>
  );
}
