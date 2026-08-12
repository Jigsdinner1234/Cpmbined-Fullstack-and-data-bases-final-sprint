'use strict';

/*
|--------------------------------------------------------------------------
| WebSocket
|--------------------------------------------------------------------------
*/

let webSocket = null;

const messageForm =
    document.getElementById('message-form');

const messageInput =
    document.getElementById('message-input');

const chatMessages =
    document.getElementById('chat-messages');

const onlineUsers =
    document.getElementById('online-users');

const onlineCount =
    document.getElementById('online-count');

const connectionDot =
    document.getElementById('connection-dot');

const connectionText =
    document.getElementById('connection-text');

const emptyMessage =
    document.getElementById('empty-chat-message');


/*
|--------------------------------------------------------------------------
| Connect
|--------------------------------------------------------------------------
*/

function connectWebSocket() {

    const protocol =
        window.location.protocol === 'https:'
            ? 'wss:'
            : 'ws:';

    const socketUrl =
        `${protocol}//${window.location.host}/ws`;

    webSocket = new WebSocket(socketUrl);

    webSocket.addEventListener(
        'open',
        () => {

            updateConnectionStatus(
                true,
                'Connected'
            );

        }
    );

    webSocket.addEventListener(
        'close',
        () => {

            updateConnectionStatus(
                false,
                'Disconnected'
            );

        }
    );

    webSocket.addEventListener(
        'error',
        () => {

            updateConnectionStatus(
                false,
                'Connection error'
            );

        }
    );

    webSocket.addEventListener(
        'message',
        event => {

            try {

                const eventData =
                    JSON.parse(event.data);

                handleSocketEvent(eventData);

            } catch (error) {

                console.error(
                    'Invalid WebSocket message:',
                    error
                );

            }

        }
    );
}


/*
|--------------------------------------------------------------------------
| Handle server events
|--------------------------------------------------------------------------
*/

function handleSocketEvent(eventData) {

    switch (eventData.type) {

        case 'newMessage':

            onNewMessageReceived(
                eventData.username,
                eventData.timestamp,
                eventData.message
            );

            break;


        case 'userJoined':

            onUserConnected(
                eventData.username
            );

            updateOnlineUsers(
                eventData.users,
                eventData.onlineCount
            );

            break;


        case 'userLeft':

            onUserDisconnected(
                eventData.username
            );

            updateOnlineUsers(
                eventData.users,
                eventData.onlineCount
            );

            break;


        case 'onlineUsers':

            updateOnlineUsers(
                eventData.users,
                eventData.onlineCount
            );

            break;


        case 'error':

            showSystemMessage(
                eventData.message,
                true
            );

            break;


        case 'banned':

            alert(eventData.message);

            window.location.href = '/';

            break;


        default:

            console.log(
                'Unknown socket event:',
                eventData
            );
    }
}


/*
|--------------------------------------------------------------------------
| Connection status
|--------------------------------------------------------------------------
*/

function updateConnectionStatus(
    connected,
    text
) {

    if (!connectionDot || !connectionText) {
        return;
    }

    connectionDot.classList.toggle(
        'online',
        connected
    );

    connectionDot.classList.toggle(
        'offline',
        !connected
    );

    connectionText.textContent = text;
}


/*
|--------------------------------------------------------------------------
| Online users
|--------------------------------------------------------------------------
*/

function updateOnlineUsers(
    users,
    count
) {

    if (!onlineUsers) {
        return;
    }

    onlineUsers.innerHTML = '';

    if (!users || users.length === 0) {

        const empty =
            document.createElement('p');

        empty.className =
            'loading-users';

        empty.textContent =
            'No users online.';

        onlineUsers.appendChild(empty);

    } else {

        users.forEach(username => {

            const userElement =
                document.createElement('div');

            userElement.className =
                'online-user';

            const dot =
                document.createElement('span');

            dot.className =
                'online-dot';

            const name =
                document.createElement('span');

            name.textContent =
                username;

            if (
                username ===
                window.currentUsername
            ) {

                name.textContent +=
                    ' (You)';

            }

            userElement.appendChild(dot);
            userElement.appendChild(name);

            onlineUsers.appendChild(
                userElement
            );

        });
    }

    if (onlineCount) {

        onlineCount.textContent =
            count || users.length;

    }
}


/*
|--------------------------------------------------------------------------
| User joined
|--------------------------------------------------------------------------
*/

function onUserConnected(username) {

    showSystemMessage(
        `User ${username} has joined the chat!`
    );
}


/*
|--------------------------------------------------------------------------
| User disconnected
|--------------------------------------------------------------------------
*/

function onUserDisconnected(username) {

    showSystemMessage(
        `User ${username} has left the chat.`
    );
}


/*
|--------------------------------------------------------------------------
| New message
|--------------------------------------------------------------------------
*/

function onNewMessageReceived(
    username,
    timestamp,
    message
) {

    if (emptyMessage) {
        emptyMessage.remove();
    }

    const messageElement =
        document.createElement('div');

    messageElement.className =
        'message';

    const header =
        document.createElement('div');

    header.className =
        'message-header';

    const usernameElement =
        document.createElement('span');

    usernameElement.className =
        'message-username';

    usernameElement.textContent =
        username;

    const timeElement =
        document.createElement('span');

    timeElement.className =
        'message-time';

    timeElement.textContent =
        formatTime(timestamp);

    const content =
        document.createElement('div');

    content.className =
        'message-content';

    content.textContent =
        message;

    header.appendChild(
        usernameElement
    );

    header.appendChild(
        timeElement
    );

    messageElement.appendChild(
        header
    );

    messageElement.appendChild(
        content
    );

    chatMessages.appendChild(
        messageElement
    );

    scrollChatToBottom();
}


/*
|--------------------------------------------------------------------------
| System message
|--------------------------------------------------------------------------
*/

function showSystemMessage(
    message,
    isError = false
) {

    if (!chatMessages) {
        return;
    }

    const systemMessage =
        document.createElement('div');

    systemMessage.className =
        isError
            ? 'system-message error-system-message'
            : 'system-message';

    systemMessage.textContent =
        message;

    chatMessages.appendChild(
        systemMessage
    );

    scrollChatToBottom();
}


/*
|--------------------------------------------------------------------------
| Send message
|--------------------------------------------------------------------------
*/

function onMessageSent(event) {

    event.preventDefault();

    if (!webSocket) {
        return;
    }

    if (
        webSocket.readyState !==
        WebSocket.OPEN
    ) {

        showSystemMessage(
            'You are not connected to the chat.',
            true
        );

        return;
    }

    const message =
        messageInput.value.trim();

    if (!message) {
        return;
    }

    webSocket.send(
        JSON.stringify({
            type: 'message',
            message
        })
    );

    messageInput.value = '';

    messageInput.focus();
}


/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

function formatTime(timestamp) {

    return new Date(
        timestamp
    ).toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit'
    });
}


function scrollChatToBottom() {

    if (!chatMessages) {
        return;
    }

    chatMessages.scrollTop =
        chatMessages.scrollHeight;
}


/*
|--------------------------------------------------------------------------
| Event listeners
|--------------------------------------------------------------------------
*/

if (messageForm) {

    messageForm.addEventListener(
        'submit',
        onMessageSent
    );

}


/*
|--------------------------------------------------------------------------
| Start WebSocket
|--------------------------------------------------------------------------
*/

if (messageForm) {
    connectWebSocket();
}

