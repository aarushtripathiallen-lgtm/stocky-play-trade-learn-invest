import type { SupabaseClient } from "@supabase/supabase-js";

export type WatchlistAsset = {
  id: string;
  user_id: string;
  symbol: string;
  name: string;
  exchange: string;
  asset_type: string;
  created_at: string;
};

export type WatchlistAssetInput = {
  symbol: string;
  name: string;
  exchange?: string;
  assetType?: string;
};

const WATCHLIST_LIMIT = 20;

const COLUMNS =
  "id, user_id, symbol, name, exchange, asset_type, created_at";

export async function listWatchlistAssets(
  supabase: SupabaseClient,
  userId: string,
): Promise<WatchlistAsset[]> {
  const { data, error } = await supabase
    .from("watchlist_assets")
    .select(COLUMNS)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []) as WatchlistAsset[];
}

export async function addWatchlistAsset(
  supabase: SupabaseClient,
  userId: string,
  asset: WatchlistAssetInput,
): Promise<WatchlistAsset> {
  const symbol = asset.symbol.trim().toUpperCase();
  const name = asset.name.trim();

  if (!symbol || symbol.length > 15 || !name) {
    throw new Error("Invalid asset details.");
  }

  // Prevent duplicate assets.
  const { data: existing, error: lookupError } = await supabase
    .from("watchlist_assets")
    .select("id")
    .eq("user_id", userId)
    .eq("symbol", symbol)
    .maybeSingle();

  if (lookupError) throw lookupError;

  if (existing) {
    throw new Error(`${symbol} is already in your Watchlist.`);
  }

  // Enforce the 20-asset limit.
  const { count, error: countError } = await supabase
    .from("watchlist_assets")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);

  if (countError) throw countError;

  if ((count ?? 0) >= WATCHLIST_LIMIT) {
    throw new Error(
      "Your Watchlist is full. Remove an asset before adding another.",
    );
  }

  const { data, error } = await supabase
    .from("watchlist_assets")
    .insert({
      user_id: userId,
      symbol,
      name,
      exchange: asset.exchange?.trim() || "",
      asset_type: asset.assetType?.trim() || "Asset",
    })
    .select(COLUMNS)
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error(`${symbol} is already in your Watchlist.`);
    }

    throw error;
  }

  return data as WatchlistAsset;
}

export async function removeWatchlistAsset(
  supabase: SupabaseClient,
  userId: string,
  assetId: string,
): Promise<void> {
  const { error } = await supabase
    .from("watchlist_assets")
    .delete()
    .eq("id", assetId)
    .eq("user_id", userId);

  if (error) throw error;
}