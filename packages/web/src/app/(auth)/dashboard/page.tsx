"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import LogoutButton from "@/components/LogoutButton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { HelloResponse } from "@sst-base-template/core";

export default function DashboardPage() {
  const { user } = useAuth();
  const [helloMessage, setHelloMessage] = useState<string | null>(null);
  const [helloError, setHelloError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchHello() {
      try {
        const res = await apiFetch("/hello");
        if (!res.ok) {
          setHelloError(`Request failed: ${res.status}`);
          return;
        }
        const data: HelloResponse = await res.json();
        setHelloMessage(data.message);
      } catch {
        setHelloError("Failed to reach the API.");
      }
    }

    fetchHello();
  }, []);

  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <LogoutButton />
      </div>

      {user && (
        <p className="mb-6 text-sm text-muted-foreground">
          Signed in as <span className="font-medium text-foreground">{user.email}</span>
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">API response — GET /hello</CardTitle>
        </CardHeader>
        <CardContent>
          {helloError ? (
            <p role="alert" className="text-sm text-destructive">
              {helloError}
            </p>
          ) : helloMessage !== null ? (
            <p className="font-mono text-sm">{helloMessage}</p>
          ) : (
            <p className="text-sm text-muted-foreground">Loading…</p>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
