export interface User {
    _id: string;
    name: string;
    email: string;
    token?: string;
}

export interface Board {
    _id: string;
    title: string;
    description?: string;
    owner: User | string;
    members: User[] | string[];
    createdAt: string;
    updatedAt: string;
}

export interface Column {
    _id: string;
    title: string;
    board: string;
    order: number;
}

export interface Card {
    _id: string;
    title: string;
    description?: string;
    column: string;
    board: string;
    order: number;
    dueDate?: string;
}
