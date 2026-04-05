
import { z } from "zod";

export const CreateUserSchema=z.object({
    name: z.string().min(3).max(20),
    password: z.string(),
    email: z.string()
})

export const SignInSchema=z.object({
    username: z.string().min(3).max(20),
    password: z.string(),
})
export const CreateRoomSchema=z.object({
    slug: z.string().min(3).max(50),
})