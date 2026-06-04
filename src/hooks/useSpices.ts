import { useState, useEffect, useCallback } from 'react';
import { Spice, NewSpiceInput } from '../types/Spice';
import {
  initDatabase,
  getAllSpices,
  getSpiceByBarcode,
  addSpice,
  updateSpice,
  deleteSpice,
  refillSpice,
} from '../database/spiceDb';
import { createSpice } from '../types/Spice';

export function useSpices() {
  const [spices, setSpices] = useState<Spice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSpices = useCallback(async () => {
    try {
      setLoading(true);
      await initDatabase();
      const data = await getAllSpices();
      setSpices(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load spices');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSpices();
  }, [loadSpices]);

  const addNewSpice = useCallback(async (input: NewSpiceInput) => {
    const spice = createSpice(input);
    await addSpice(spice);
    await loadSpices();
    return spice;
  }, [loadSpices]);

  const checkBarcode = useCallback(async (barcode: string): Promise<Spice | null> => {
    return await getSpiceByBarcode(barcode);
  }, []);

  const updateSpiceAmount = useCallback(async (id: string, amountPercent: number) => {
    const spice = spices.find((s) => s.id === id);
    if (!spice) return;
    
    const updated: Spice = {
      ...spice,
      amountPercent,
      dateUpdated: Date.now(),
    };
    await updateSpice(updated);
    await loadSpices();
  }, [spices, loadSpices]);

  const refill = useCallback(async (id: string) => {
    const updated = await refillSpice(id);
    if (updated) {
      await loadSpices();
    }
    return updated;
  }, [loadSpices]);

  const removeSpice = useCallback(async (id: string) => {
    await deleteSpice(id);
    await loadSpices();
  }, [loadSpices]);

  const getSpiceById = useCallback((id: string) => {
    return spices.find((s) => s.id === id) || null;
  }, [spices]);

  return {
    spices,
    loading,
    error,
    addNewSpice,
    checkBarcode,
    updateSpiceAmount,
    refill,
    removeSpice,
    getSpiceById,
    refresh: loadSpices,
  };
}
