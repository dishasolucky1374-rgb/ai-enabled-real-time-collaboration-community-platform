import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { User } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { PrismaService } from '../prisma/prisma.service';

type PublicUser = Pick<User, 'id' | 'email' | 'name' | 'role'>;

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async register(
    email: string,
    password: string,
    name: string,
  ): Promise<{ token: string; user: PublicUser }> {
    const secret = this.jwtSecret();
    const passwordHash = await bcrypt.hash(password, 12);

    try {
      const user = await this.prisma.user.create({
        data: { email: email.toLowerCase(), passwordHash, name },
      });
      return this.createSession(user, secret);
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('An account with this email already exists.');
      }
      throw error;
    }
  }

  async login(
    email: string,
    password: string,
  ): Promise<{ token: string; user: PublicUser }> {
    const secret = this.jwtSecret();
    const user = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password.');
    }
    return this.createSession(user, secret);
  }

  private jwtSecret(): string {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
      throw new Error('JWT_SECRET must be configured with at least 32 characters.');
    }
    return secret;
  }

  private createSession(user: User, secret: string): { token: string; user: PublicUser } {
    const token = jwt.sign(
      { sub: user.id, role: user.role },
      secret,
      { expiresIn: '7d' },
    );
    const { id, email, name, role } = user;
    return { token, user: { id, email, name, role } };
  }
}
