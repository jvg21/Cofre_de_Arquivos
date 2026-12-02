import z from "zod";

export const urlSchema = z.object({
    id: z.number().int().positive().optional(),
    name: z.string().trim().optional(),
    content: z.string().trim().min(1, "URL é obrigatória"), // 
})