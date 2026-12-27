import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Bookmark, Check, LoaderCircle } from "lucide-react";

import { useAuth } from "@/lib/auth/AuthProvider";
import {
  addWatchlistAsset,
  listWatchlistAssets,
} from "@/lib/watchlist";

type Props = {
  symbol: string;
  name: string;
  exchange: string;
  assetType?: string;
};

export function WatchlistSaveButton({
  symbol,
  name,
  exchange,
  assetType = "Asset",
}: Props) {
  const { supabase, user, loading: authLoading } = useAuth();

  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    setSaved(false);
    setMessage("");

    if (!supabase || !user) {
      return () => {
        active = false;
      };
    }

    void listWatchlistAssets(supabase, user.id)
      .then((assets) => {
        if (active) {
          setSaved(
            assets.some(
              (asset) =>
                asset.symbol.toUpperCase() === symbol.toUpperCase(),
            ),
          );
        }
      })
      .catch((error: unknown) => {
        console.error("Could not check Stocky Watchlist:", error);
      });

    return () => {
      active = false;
    };
  }, [supabase, user?.id, symbol]);

  async function saveAsset() {
    if (!supabase || !user || saving || saved) return;

    setSaving(true);
    setMessage("");

    try {
      await addWatchlistAsset(supabase, user.id, {
        symbol,
        name,
        exchange,
        assetType,
      });

      setSaved(true);
      setMessage("Added to your Watchlist.");
    } catch (error) {
      const text =
        error instanceof Error ? error.message : "Could not save asset.";

      if (text.toLowerCase().includes("already in your watchlist")) {
        setSaved(true);
        setMessage("Already in your Watchlist.");
      } else {
        setMessage(text);
      }
    } finally {
      setSaving(false);
    }
  }

  if (authLoading) {
    return (
      <button
        type="button"
        disabled
        className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm opacity-60"
      >
        <LoaderCircle className="h-4 w-4 animate-spin" />
        Checking account
      </button>
    );
  }

  if (!user) {
    return (
      <Link
        to="/auth"
        className="inline-flex items-center gap-2 rounded-lg border border-primary/40 px-3 py-2 text-sm font-medium text-primary transition hover:bg-primary/10"
      >
        <Bookmark className="h-4 w-4" />
        Sign in to save
      </Link>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={saveAsset}
        disabled={saved || saving || !supabase}
        className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition ${
          saved
            ? "border-bull/40 bg-bull/10 text-bull"
            : "border-primary/40 text-primary hover:bg-primary/10"
        } disabled:cursor-not-allowed disabled:opacity-70`}
      >
        {saving ? (
          <LoaderCircle className="h-4 w-4 animate-spin" />
        ) : saved ? (
          <Check className="h-4 w-4" />
        ) : (
          <Bookmark className="h-4 w-4" />
        )}

        {saving ? "Saving..." : saved ? "Saved" : "Add to Watchlist"}
      </button>

      {message && (
        <span
          role="status"
          className="text-xs text-muted-foreground"
        >
          {message}
        </span>
      )}
    </div>
  );
}