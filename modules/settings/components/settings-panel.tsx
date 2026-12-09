import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function SettingsPanel() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm text-zinc-300">
        <p>Mode: local, single user. There are no accounts and no cloud database.</p>
        <p>Data is stored by the local Python backend. Run both servers on your machine.</p>
        <p>
          Backend connection is set with <code>NEXT_PUBLIC_API_BASE_URL</code> or <code>UPSTREAM_NEXT_API_BASE_URL</code>.
          See the README for details.
        </p>
      </CardContent>
    </Card>
  );
}
