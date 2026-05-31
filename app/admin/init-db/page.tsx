"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function InitDbPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const initDb = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/init-db', { method: 'POST' });
      const data = await res.json();
      setResult(data);
    } catch (error) {
      setResult({ success: false, error: 'Network error' });
    } finally {
      setLoading(false);
    }
  };

  const checkDbStatus = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/debug/db-status');
      const data = await res.json();
      setResult(data);
    } catch (error) {
      setResult({ success: false, error: 'Network error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Database Initialization</h1>
      
      <div className="space-y-4">
        <Button onClick={initDb} disabled={loading} className="w-full">
          {loading ? 'Initializing...' : 'Initialize Database Tables'}
        </Button>
        
        <Button onClick={checkDbStatus} disabled={loading} variant="outline" className="w-full">
          {loading ? 'Checking...' : 'Check Database Status'}
        </Button>

        {result && (
          <div className="mt-4 p-4 bg-gray-100 rounded-lg">
            <pre className="text-xs overflow-auto">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
