import { useState } from "react";

export type RequestError = { message: string; field?: string };

const useRequest = (url: string, method: string) => {
  const [errors, setErrors] = useState<RequestError[] | null>(null);
  const [loading, setLoading] = useState(false);

  const doRequest = async (body?: unknown, options?: { onSuccess?: () => void, onError?: (error: RequestError[]) => void }) => {
    setLoading(true);
    setErrors(null);
    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) {
        setErrors(
          Array.isArray(data?.errors)
            ? data.errors
            : [{ message: "Request failed" }],
        );
        options?.onError?.(data.errors);
        return null;
      }
      options?.onSuccess?.();
      return data;
    } catch (error) {
      options?.onError?.(error as RequestError[]);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { doRequest, errors, loading };
};

export default useRequest;
