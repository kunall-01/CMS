import { AppError, type Caller } from "@standup/shared";
import { userRepository, type UserRow } from "../repositories/user.repository.js";

export function toUserDto(user: UserRow) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
    role: user.role,
    createdAt: new Date(user.createdAt).toISOString(),
  };
}

export const userService = {
  async me(caller: Caller) {
    const user = await userRepository.findById(caller.id);
    if (!user) throw AppError.unauthorized();
    return toUserDto(user);
  },

  async list() {
    return (await userRepository.list()).map(toUserDto);
  },

  async setRole(caller: Caller, userId: string, role: "admin" | "user") {
    if (caller.id === userId && role !== "admin") {
      throw AppError.validation("You cannot remove your own admin role");
    }
    const user = await userRepository.setRole(userId, role);
    if (!user) throw AppError.notFound("User not found");
    return toUserDto(user);
  },

  /** Internal: contact details for other services (e.g. notification emails). */
  async findMany(ids: string[]) {
    return (await userRepository.findByIds(ids)).map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
    }));
  },

  async findByEmail(email: string) {
    const user = await userRepository.findByEmail(email);
    if (!user) throw AppError.notFound("User not found");
    return toUserDto(user);
  },
};
