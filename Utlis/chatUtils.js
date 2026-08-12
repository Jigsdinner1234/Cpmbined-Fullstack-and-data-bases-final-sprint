const Message = require('../models/Message');

let connectedClients = [];

/**
 * Get all currently connected clients.
 */
function getConnectedClients() {
    return connectedClients;
}

/**
 * Get the number of currently connected users.
 */
function getOnlineCount() {
    return connectedClients.length;
}

/**
 * Get usernames of currently connected users.
 */
function getOnlineUsers() {
    return connectedClients.map(client => client.username);
}

/**
 * Add a client to the connected client list.
 */
function onNewClientConnected(newSocket, username, userId) {
    const client = {
        socket: newSocket,
        username,
        userId: userId.toString()
    };

    connectedClients.push(client);

    return client;
}

/**
 * Remove a client from the connected client list.
 */
function onClientDisconnected(socket) {
    const index = connectedClients.findIndex(
        client => client.socket === socket
    );

    if (index !== -1) {
        const disconnectedClient = connectedClients[index];
        connectedClients.splice(index, 1);

        return disconnectedClient;
    }

    return null;
}

/**
 * Save a new chat message to MongoDB.
 */
async function onNewMessage(message, username, id) {
    const newMessage = new Message({
        message,
        username,
        userId: id
    });

    return await newMessage.save();
}

/**
 * Send data to all currently connected clients.
 */
function broadcast(data) {
    const message = JSON.stringify(data);

    connectedClients.forEach(client => {
        if (client.socket.readyState === 1) {
            client.socket.send(message);
        }
    });
}

/**
 * Send data to one client.
 */
function sendToClient(socket, data) {
    if (socket.readyState === 1) {
        socket.send(JSON.stringify(data));
    }
}

module.exports = {
    connectedClients,
    getConnectedClients,
    getOnlineCount,
    getOnlineUsers,
    onClientDisconnected,
    onNewClientConnected,
    onNewMessage,
    broadcast,
    sendToClient
};
