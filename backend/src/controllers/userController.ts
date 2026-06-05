import { Request, Response } from 'express';
import { AppDataSource } from '../data-source';
import { User } from '../entity/User';

export async function updateProfile(req: Request, res: Response) {
  const { username, avatarUrl } = req.body;
  const userRepo = AppDataSource.getRepository(User);

  const user = await userRepo.findOne({ where: { id: req.user!.id } });
  if (!user) { res.status(404).json({ error: 'User not found' }); return; }

  // Validate username if provided
  if (username !== undefined) {
    if (!username || !username.trim()) {
      res.status(400).json({ error: 'Username cannot be empty' }); return;
    }
    if (username.trim().length > 100) {
      res.status(400).json({ error: 'Username must be 100 characters or fewer' }); return;
    }
  }

  // Validate avatarUrl if provided
  if (avatarUrl !== undefined && avatarUrl) {
    try { new URL(avatarUrl); } catch {
      res.status(400).json({ error: 'Avatar URL must be a valid URL' }); return;
    }
  }

  if (username !== undefined) user.username = username.trim();
  if (avatarUrl !== undefined) user.avatarUrl = avatarUrl || null;

  await userRepo.save(user);
  const { password: _, ...rest } = user;
  res.json(rest);
}
