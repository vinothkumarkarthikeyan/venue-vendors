import { Request, Response } from 'express';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { AppDataSource } from '../data-source';
import { User } from '../entity/User';
import { HirerProfile } from '../entity/HirerProfile';

const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const isStrongPassword = (pw: string) =>
  pw.length >= 6 &&
  /[A-Z]/.test(pw) &&
  /[a-z]/.test(pw) &&
  /[^A-Za-z0-9]/.test(pw);

function signToken(user: User) {
  return jwt.sign(
    { id: user.id, role: user.role, username: user.username },
    process.env.JWT_SECRET || 'secret',
    { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn'] }
  );
}

function safeUser(user: User) {
  const { password: _, ...rest } = user;
  return rest;
}

export async function register(req: Request, res: Response) {
  const { email, password, username, role } = req.body;

  if (!email || !password || !username || !role) {
    res.status(400).json({ error: 'All fields are required' });
    return;
  }
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Invalid email format' });
    return;
  }
  if (!isStrongPassword(password)) {
    res.status(400).json({
      error: 'Password must be at least 6 characters with at least 1 uppercase, 1 lowercase, and 1 special character',
    });
    return;
  }
  if (!['hirer', 'vendor'].includes(role)) {
    res.status(400).json({ error: 'Role must be hirer or vendor' });
    return;
  }

  const userRepo = AppDataSource.getRepository(User);
  const existing = await userRepo.findOne({ where: { email: email.toLowerCase() } });
  if (existing) {
    res.status(400).json({ error: 'Email is already registered' });
    return;
  }

  const hashed = await bcrypt.hash(password, 12);
  const user = userRepo.create({ email: email.toLowerCase(), password: hashed, username, role });
  await userRepo.save(user);

  if (role === 'hirer') {
    const profileRepo = AppDataSource.getRepository(HirerProfile);
    await profileRepo.save(profileRepo.create({ hirerId: user.id, starsReceived: 0, complianceScore: 0 }));
  }

  res.status(201).json({ token: signToken(user), user: safeUser(user) });
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }

  const userRepo = AppDataSource.getRepository(User);
  const user = await userRepo.findOne({ where: { email: email.toLowerCase() } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  res.json({ token: signToken(user), user: safeUser(user) });
}

export async function getProfile(req: Request, res: Response) {
  const userRepo = AppDataSource.getRepository(User);
  const user = await userRepo.findOne({ where: { id: req.user!.id } });
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json(safeUser(user));
}
