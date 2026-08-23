import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatUnits, parseUnits } from "viem";
import { api } from "../lib/api";

export function toWeiString(value: string | number, decimals = 18): string {
  return parseUnits(value.toString(), decimals).toString();
}

export function fromWeiNumber(value: string, decimals = 18): number {
  return parseFloat(formatUnits(BigInt(value), decimals));
}

interface CreateOrderPayload {
  type: "buy" | "sell";
  amount: string; // wei string
  price: string; // wei string
  nonce: number;
  deadline: number;
  signature: string;
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateOrderPayload) => api.createOrder(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

export interface OpenOrder {
  _id: string;
  type: "buy" | "sell";
  amount: string;
  price: string;
  status: string;
}

export function useOpenOrders() {
  return useQuery({
    queryKey: ["orders", "open"],
    queryFn: () => api.getOrders("open"),
    refetchInterval: 5000, // poll every 5s so the book feels live
    select: (data) => (data.orders as OpenOrder[]) ?? [],
  });
}