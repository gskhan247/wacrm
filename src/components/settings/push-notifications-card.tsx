'use client';

import { useCallback, useEffect, useState } from 'react';
import { Smartphone, Loader2, CircleAlert } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';

function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

type State = 'loading' | 'unsupported' | 'unconfigured' | 'ready';

/**
 * "Phone alerts" card: Web Push that arrives even when the app is closed
 * (new customer message, AI handoff). Per device: each phone or browser
 * subscribes on its own.
 */
export function PushNotificationsCard({ className }: { className?: string }) {
  const [state, setState] = useState<State>('loading');
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    if (
      !('serviceWorker' in navigator) ||
      !('PushManager' in window) ||
      !('Notification' in window)
    ) {
      setState('unsupported');
      return;
    }
    try {
      const res = await fetch('/api/push/subscribe');
      const info = await res.json();
      if (!info.configured) {
        setState('unconfigured');
        return;
      }
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      setSubscribed(!!sub && Notification.permission === 'granted');
      setState('ready');
    } catch {
      setState('unsupported');
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const enable = async () => {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      toast.error('Notifications are blocked. Allow them in the browser site settings.');
      return;
    }
    const info = await (await fetch('/api/push/subscribe')).json();
    const reg = await navigator.serviceWorker.ready;
    const sub =
      (await reg.pushManager.getSubscription()) ??
      (await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(info.publicKey),
      }));
    const res = await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscription: sub.toJSON() }),
    });
    if (!res.ok) throw new Error('save failed');
    setSubscribed(true);
  };

  const disable = async () => {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub) {
      await fetch('/api/push/subscribe', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ endpoint: sub.endpoint }),
      });
      await sub.unsubscribe();
    }
    setSubscribed(false);
  };

  const onToggle = async (next: boolean) => {
    setBusy(true);
    try {
      if (next) await enable();
      else await disable();
    } catch {
      toast.error('Could not change phone alerts. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const sendTest = async () => {
    const res = await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ test: true }),
    });
    if (!res.ok) toast.error('Test alert failed.');
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <Smartphone className="size-4 text-muted-foreground" />
          Phone alerts
        </CardTitle>
        <CardDescription>
          Get an alert on this device when a customer writes, and an urgent one
          when the AI agent hands a chat to you. Works with the app closed.
          Turn it on separately on each phone.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {state === 'loading' && (
          <Loader2 className="size-4 animate-spin text-muted-foreground" />
        )}
        {state === 'unsupported' && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <CircleAlert className="size-4 shrink-0" />
            This browser does not support push alerts. On Android use Chrome
            and install the app first.
          </p>
        )}
        {state === 'unconfigured' && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <CircleAlert className="size-4 shrink-0" />
            Phone alerts are not set up on the server yet.
          </p>
        )}
        {state === 'ready' && (
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-foreground">
              {subscribed ? 'On for this device' : 'Off for this device'}
            </span>
            <div className="flex items-center gap-3">
              {subscribed && (
                <Button variant="outline" size="sm" onClick={sendTest}>
                  Send test
                </Button>
              )}
              <Switch checked={subscribed} disabled={busy} onCheckedChange={onToggle} />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
