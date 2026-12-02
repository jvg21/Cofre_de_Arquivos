export interface TagRequest  {
    id: number,
    type: string,
    content: string,
    isActive: boolean,
}

export type TagEntity = {
    id: number,
    type: string,
    content?: string,
    isActive?: boolean,
}