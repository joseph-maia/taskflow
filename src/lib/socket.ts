import { Server as HTTPServer } from "http";
import { Server as SocketIOServer } from "socket.io";

let io: SocketIOServer | null = null;

export const initSocketServer = (httpServer: HTTPServer) => {
  if (!io) {
    io = new SocketIOServer(httpServer, {
      cors: {
        origin: process.env.NEXTAUTH_URL || "http://localhost:3000",
        methods: ["GET", "POST"],
      },
    });

    io.on("connection", (socket) => {
      console.log("New client connected:", socket.id);

      // Join user to their personal room
      socket.on("user:join", (userId: string) => {
        socket.join(`user:${userId}`);
        console.log(`User ${userId} joined their room`);
      });

      // Join team rooms
      socket.on("team:join", (teamId: string) => {
        socket.join(`team:${teamId}`);
        console.log(`Socket ${socket.id} joined team ${teamId}`);
      });

      // Join project rooms
      socket.on("project:join", (projectId: string) => {
        socket.join(`project:${projectId}`);
        console.log(`Socket ${socket.id} joined project ${projectId}`);
      });

      // Task events
      socket.on("task:created", (data) => {
        socket.to(`project:${data.projectId}`).emit("task:created", data);
      });

      socket.on("task:updated", (data) => {
        socket.to(`project:${data.projectId}`).emit("task:updated", data);
      });

      socket.on("task:moved", (data) => {
        socket.to(`project:${data.projectId}`).emit("task:moved", data);
      });

      socket.on("task:deleted", (data) => {
        socket.to(`project:${data.projectId}`).emit("task:deleted", data);
      });

      // Comment events
      socket.on("comment:added", (data) => {
        socket.to(`project:${data.projectId}`).emit("comment:added", data);
      });

      // Notification events
      socket.on("notification:send", (data) => {
        socket.to(`user:${data.userId}`).emit("notification:new", data);
      });

      // Typing indicators
      socket.on("typing:start", (data) => {
        socket.to(`project:${data.projectId}`).emit("typing:start", {
          userId: data.userId,
          taskId: data.taskId,
        });
      });

      socket.on("typing:stop", (data) => {
        socket.to(`project:${data.projectId}`).emit("typing:stop", {
          userId: data.userId,
          taskId: data.taskId,
        });
      });

      socket.on("disconnect", () => {
        console.log("Client disconnected:", socket.id);
      });
    });
  }

  return io;
};

export const getSocketServer = () => io;