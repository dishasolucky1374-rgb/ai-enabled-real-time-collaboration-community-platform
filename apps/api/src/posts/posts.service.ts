import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePostDto } from './post.dto';

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(take = 20, cursor?: string) {
    const posts = await this.prisma.post.findMany({
      take: take + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      include: { author: { select: { id: true, name: true } } },
    });

    const hasMore = posts.length > take;
    if (hasMore) posts.pop();
    return {
      items: posts,
      nextCursor: hasMore ? posts[posts.length - 1]?.id ?? null : null,
    };
  }

  create(authorId: string, dto: CreatePostDto) {
    return this.prisma.post.create({
      data: { authorId, title: dto.title.trim(), content: dto.content.trim() },
      include: { author: { select: { id: true, name: true } } },
    });
  }
}
