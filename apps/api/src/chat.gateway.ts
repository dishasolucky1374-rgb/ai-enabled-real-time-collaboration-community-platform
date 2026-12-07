import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException,
} from '@nestjs/websockets';
import * as jwt from 'jsonwebtoken';
import { Server, Socket } from 'socket.io';
import { PrismaService } from './prisma/prisma.service';

interface ChatSocket extends Socket {
  data: { userId?: string };
}

interface SendMessage {
  room: string;
  text: string;
}

@WebSocketGateway({
  cors: { origin: process.env.WEB_ORIGIN ?? 'http://localhost:3000' },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  private server!: Server;

  constructor(private readonly prisma: PrismaService) {}

  handleConnection(client: ChatSocket): void {
    const token = client.handshake.auth?.token;
    const secret = process.env.JWT_SECRET;

    if (typeof token !== 'string' || !secret || secret.length < 32) {
      client.disconnect(true);
      return;
    }

    try {
      const payload = jwt.verify(token, secret);
      if (typeof payload !== 'object' || typeof payload.sub !== 'string') {
        client.disconnect(true);
        return;
      }
      client.data.userId = payload.sub;
    } catch {
      client.disconnect(true);
    }
  }

  handleDisconnect(_client: ChatSocket): void {}

  @SubscribeMessage('room:join')
  async joinRoom(
    @ConnectedSocket() client: ChatSocket,
    @MessageBody() room: unknown,
  ): Promise<{ joined: boolean }> {
    if (!client.data.userId) throw new WsException('Authentication required.');
    if (room !== 'general') throw new WsException('Unknown chat room.');

    const chatRoom = await this.prisma.room.upsert({
      where: { slug: 'general' },
      create: { slug: 'general' },
      update: {},
    });
    await this.prisma.roomMember.upsert({
      where: {
        roomId_userId: { roomId: chatRoom.id, userId: client.data.userId },
      },
      create: { roomId: chatRoom.id, userId: client.data.userId },
      update: {},
    });
    await client.join('general');
    return { joined: true };
  }

  @SubscribeMessage('message:send')
  async sendMessage(
    @ConnectedSocket() client: ChatSocket,
    @MessageBody() payload: SendMessage,
  ): Promise<{ sent: boolean }> {
    const userId = client.data.userId;
    if (!userId) throw new WsException('Authentication required.');
    if (
      !payload ||
      payload.room !== 'general' ||
      typeof payload.text !== 'string' ||
      payload.text.trim().length === 0 ||
      payload.text.length > 4000
    ) {
      throw new WsException('Invalid chat message.');
    }

    const room = await this.prisma.room.findUnique({
      where: { slug: payload.room },
    });
    if (!room) throw new WsException('Join the room before sending messages.');

    const membership = await this.prisma.roomMember.findUnique({
      where: { roomId_userId: { roomId: room.id, userId } },
    });
    if (!membership) throw new WsException('Join the room before sending messages.');

    const message = await this.prisma.message.create({
      data: { roomId: room.id, authorId: userId, text: payload.text.trim() },
      include: { author: { select: { id: true, name: true } } },
    });
    this.server.to(payload.room).emit('message:new', message);
    return { sent: true };
  }
}
