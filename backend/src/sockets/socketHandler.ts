import { Server, Socket } from 'socket.io';

const socketHandler = (io: Server) => {
    io.on('connection', (socket: Socket) => {
        console.log('New client connected:', socket.id);

        socket.on('join_board', (boardId: string) => {
            socket.join(boardId);
            console.log(`Socket ${socket.id} joined board ${boardId}`);
        });

        socket.on('leave_board', (boardId: string) => {
            socket.leave(boardId);
            console.log(`Socket ${socket.id} left board ${boardId}`);
        });

        // Card Events
        socket.on('card_create', (data) => {
            io.to(data.boardId).emit('card_created', data);
        });

        socket.on('card_update', (data) => {
            io.to(data.boardId).emit('card_updated', data);
        });

        socket.on('card_move', (data) => {
            // data should contain boardId, cardId, sourceColumnId, destColumnId, newOrder, etc.
            // For simplicity, we can just emit the updated card or the whole board state if needed,
            // but usually we emit the specific change.
            io.to(data.boardId).emit('card_moved', data);
        });

        socket.on('card_delete', (data) => {
            io.to(data.boardId).emit('card_deleted', data);
        });

        // Column Events
        socket.on('column_create', (data) => {
            io.to(data.boardId).emit('column_created', data);
        });

        socket.on('column_update', (data) => {
            io.to(data.boardId).emit('column_updated', data);
        });

        socket.on('column_delete', (data) => {
            io.to(data.boardId).emit('column_deleted', data);
        });

        socket.on('disconnect', () => {
            console.log('Client disconnected:', socket.id);
        });
    });
};

export default socketHandler;
