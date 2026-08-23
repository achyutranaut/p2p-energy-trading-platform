import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useQueryClient } from '@tanstack/react-query';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5050';

let socketInstance: Socket | null = null;

export function useSocket() {
  const [connected, setConnected] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!socketInstance) {
      socketInstance = io(SOCKET_URL, {
        transports: ['websocket', 'polling'],
        withCredentials: true,
      });
    }

    const socket = socketInstance;

    function onConnect() {
      setConnected(true);
      console.log('[Socket] Connected to backend real-time stream.');
    }

    function onDisconnect() {
      setConnected(false);
      console.log('[Socket] Disconnected from backend.');
    }

    function onOrderEvent(data: unknown) {
      console.log('[Socket] Realtime order event:', data);
      // Invalidate orders queries across the app
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    }

    function onTradeEvent(data: unknown) {
      console.log('[Socket] Realtime trade event:', data);
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['trades'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    }

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('order:created', onOrderEvent);
    socket.on('order:matched', onTradeEvent);
    socket.on('trade:settled', onTradeEvent);
    socket.on('order:cancelled', onOrderEvent);

    if (socket.connected) {
      setConnected(true);
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('order:created', onOrderEvent);
      socket.off('order:matched', onTradeEvent);
      socket.off('trade:settled', onTradeEvent);
      socket.off('order:cancelled', onOrderEvent);
    };
  }, [queryClient]);

  return { socket: socketInstance, isConnected: connected };
}
