"use client";

import { useCallback, useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/client";
import type { Inventory } from "@/types/database";

export function useRealtimeInventory(productIds?: string[]) {
  const [inventory, setInventory] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  const fetchInventory = useCallback(async () => {
    const supabase = createClient();
    let query = supabase.from("inventory").select("product_id, quantity");

    if (productIds?.length) {
      query = query.in("product_id", productIds);
    }

    const { data, error } = await query;

    if (!error && data) {
      const map: Record<string, number> = {};
      for (const row of data as Pick<Inventory, "product_id" | "quantity">[]) {
        map[row.product_id] = row.quantity;
      }
      setInventory(map);
    }
    setLoading(false);
  }, [productIds]);

  useEffect(() => {
    fetchInventory();

    const supabase = createClient();
    const channel = supabase
      .channel("inventory-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "inventory" },
        (payload) => {
          const row = payload.new as Inventory | undefined;
          if (row?.product_id) {
            setInventory((prev) => ({
              ...prev,
              [row.product_id]: row.quantity,
            }));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchInventory]);

  const getStock = useCallback(
    (productId: string) => inventory[productId] ?? 0,
    [inventory]
  );

  return { inventory, loading, getStock, refetch: fetchInventory };
}
