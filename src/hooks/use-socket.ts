"use client";

import { useEffect, useState } from "react";
import io, { Socket } from "socket.io-client";

let socket: Socket | null = null;

export const useSocket = () => {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Initialize socket connection
    if (!socket) {
      socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001", {
        autoConnect: true,
      });

      socket.on("connect", () => {
        console.log("Connected to socket server");
        setIsConnected(true);
      });

      socket.on("disconnect", () => {
        console.log("Disconnected from socket server");
        setIsConnected(false);
      });
    }

    return () => {
      if (socket) {
        socket.disconnect();
        socket = null;
      }
    };
  }, []);

  const joinUser = (userId: string) => {
    if (socket) {
      socket.emit("user:join", userId);
    }
  };

  const joinTeam = (teamId: string) => {
    if (socket) {
      socket.emit("team:join", teamId);
    }
  };

  const joinProject = (projectId: string) => {
    if (socket) {
      socket.emit("project:join", projectId);
    }
  };

  const emitTaskCreated = (data: any) => {
    if (socket) {
      socket.emit("task:created", data);
    }
  };

  const emitTaskUpdated = (data: any) => {
    if (socket) {
      socket.emit("task:updated", data);
    }
  };

  const emitTaskMoved = (data: any) => {
    if (socket) {
      socket.emit("task:moved", data);
    }
  };

  const emitTaskDeleted = (data: any) => {
    if (socket) {
      socket.emit("task:deleted", data);
    }
  };

  const onTaskCreated = (callback: (data: any) => void) => {
    if (socket) {
      socket.on("task:created", callback);
    }
  };

  const onTaskUpdated = (callback: (data: any) => void) => {
    if (socket) {
      socket.on("task:updated", callback);
    }
  };

  const onTaskMoved = (callback: (data: any) => void) => {
    if (socket) {
      socket.on("task:moved", callback);
    }
  };

  const onTaskDeleted = (callback: (data: any) => void) => {
    if (socket) {
      socket.on("task:deleted", callback);
    }
  };

  const onNotification = (callback: (data: any) => void) => {
    if (socket) {
      socket.on("notification:new", callback);
    }
  };

  const emitTypingStart = (projectId: string, userId: string, taskId: string) => {
    if (socket) {
      socket.emit("typing:start", { projectId, userId, taskId });
    }
  };

  const emitTypingStop = (projectId: string, userId: string, taskId: string) => {
    if (socket) {
      socket.emit("typing:stop", { projectId, userId, taskId });
    }
  };

  const onTypingStart = (callback: (data: any) => void) => {
    if (socket) {
      socket.on("typing:start", callback);
    }
  };

  const onTypingStop = (callback: (data: any) => void) => {
    if (socket) {
      socket.on("typing:stop", callback);
    }
  };

  return {
    socket,
    isConnected,
    joinUser,
    joinTeam,
    joinProject,
    emitTaskCreated,
    emitTaskUpdated,
    emitTaskMoved,
    emitTaskDeleted,
    onTaskCreated,
    onTaskUpdated,
    onTaskMoved,
    onTaskDeleted,
    onNotification,
    emitTypingStart,
    emitTypingStop,
    onTypingStart,
    onTypingStop,
  };
};