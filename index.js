require('dotenv').config();

const express = require('express');
const expressWs = require('express-ws');
const path = require('path');
const mongoose = require('mongoose');
const session = require('express-session');
const bcrypt = require('bcrypt');

const User = require('./models/User');
const Message = require('./models/Message');

const {
    getOnlineCount,
    getOnlineUsers,
    onClientDisconnected,
    onNewClientConnected,
    onNewMessage,
    broadcast,
    sendToClient
} = require('./utils/chatUtils');

const PORT = process.env.PORT || 3000;
const MONGO_URI =
    process.env.MONGO_URI || 'mongodb://localhost:27017/realtime_chat';

const app = express();

expressWs(app);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, 'public')));

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(
    session({
        secret: process.env.SESSION_SECRET || 'chat-app-secret',
        resave: false,
        saveUninitialized: false,
        cookie: {
            maxAge: 1000 * 60 * 60 * 24
        }
    })
);

/*
|--------------------------------------------------------------------------
| Middleware
|--------------------------------------------------------------------------
*/

function requireLogin(request, response, next) {
    if (!request.session.userId) {
        return response.redirect('/login');
    }

    next();
}

async function requireAdmin(request, response, next) {
    if (!request.session.userId) {
        return response.redirect('/login');
    }

    try {
        const user = await User.findById(request.session.userId);

        if (!user || user.banned) {
            request.session.destroy(() => {
                response.redirect('/login');
            });

            return;
        }

        if (user.role !== 'admin') {
            return response.status(403).render('error', {
                title: 'Access Denied',
                message: 'You do not have administrator privileges.'
            });
        }

        next();
    } catch (error) {
        console.error(error);

        return response.status(500).render('error', {
            title: 'Server Error',
            message: 'Something went wrong.'
        });
    }
}

/*
|--------------------------------------------------------------------------
| Home
|--------------------------------------------------------------------------
*/

app.get('/', async (request, response) => {
    if (request.session.userId) {
        return response.redirect('/dashboard');
    }

    return response.render('index/unauthenticated', {
        onlineCount: getOnlineCount()
    });
});

/*
|--------------------------------------------------------------------------
| Login
|--------------------------------------------------------------------------
*/

app.get('/login', (request, response) => {
    if (request.session.userId) {
        return response.redirect('/dashboard');
    }

    return response.render('login', {
        errorMessage: null
    });
});

app.post('/login', async (request, response) => {
    const { username, password } = request.body;

    if (!username || !password) {
        return response.render('login', {
            errorMessage: 'Please enter both your username and password.'
        });
    }

    try {
        const user = await User.findOne({
            username: username.trim()
        });

        if (!user) {
            return response.render('login', {
                errorMessage: 'Invalid username or password.'
            });
        }

        if (user.banned) {
            return response.render('login', {
                errorMessage: 'This account has been banned.'
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatches) {
            return response.render('login', {
                errorMessage: 'Invalid username or password.'
            });
        }

        request.session.userId = user._id.toString();
        request.session.username = user.username;
        request.session.role = user.role;

        request.session.loginTime = new Date();

        return response.redirect('/dashboard');
    } catch (error) {
        console.error('Login error:', error);

        return response.render('login', {
            errorMessage: 'An error occurred while logging in.'
        });
    }
});

/*
|--------------------------------------------------------------------------
| Registration
|--------------------------------------------------------------------------
*/

app.get('/signup', (request, response) => {
    if (request.session.userId) {
        return response.redirect('/dashboard');
    }

    return response.render('signup', {
        errorMessage: null
    });
});

app.post('/signup', async (request, response) => {
    const { username, password } = request.body;

    const cleanUsername = username ? username.trim() : '';

    if (!cleanUsername || !password) {
        return response.render('signup', {
            errorMessage: 'Username and password are required.'
        });
    }

    if (cleanUsername.length < 3) {
        return response.render('signup', {
            errorMessage: 'Username must be at least 3 characters.'
        });
    }

    if (cleanUsername.length > 30) {
        return response.render('signup', {
            errorMessage: 'Username cannot exceed 30 characters.'
        });
    }

    if (password.length < 6) {
        return response.render('signup', {
            errorMessage: 'Password must be at least 6 characters.'
        });
    }

    try {
        const existingUser = await User.findOne({
            username: cleanUsername
        });

        if (existingUser) {
            return response.render('signup', {
                errorMessage:
                    'That username is already taken. Please choose another.'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = new User({
            username: cleanUsername,
            password: hashedPassword,
            role: 'user'
        });

        await user.save();

        return response.redirect('/login');
    } catch (error) {
        console.error('Signup error:', error);

        if (error.code === 11000) {
            return response.render('signup', {
                errorMessage:
                    'That username is already taken. Please choose another.'
            });
        }

        return response.render('signup', {
            errorMessage:
                'An error occurred while creating your account.'
        });
    }
});

/*
|--------------------------------------------------------------------------
| Dashboard / Chat
|--------------------------------------------------------------------------
*/

app.get('/dashboard', requireLogin, async (request, response) => {
    try {
        const user = await User.findById(request.session.userId);

        if (!user || user.banned) {
            request.session.destroy(() => {
                response.redirect('/login');
            });

            return;
        }

        const loginTime =
            request.session.loginTime || new Date();

        const messages = await Message.find({
            timestamp: {
                $gte: new Date(loginTime)
            }
        })
            .sort({ timestamp: 1 })
            .lean();

        return response.render('index/authenticated', {
            user,
            messages
        });
    } catch (error) {
        console.error('Dashboard error:', error);

        return response.status(500).render('error', {
            title: 'Server Error',
            message: 'Unable to load the chat.'
        });
    }
});

/*
|--------------------------------------------------------------------------
| Profile
|--------------------------------------------------------------------------
*/

app.get('/profile', requireLogin, async (request, response) => {
    try {
        const user = await User.findById(request.session.userId).lean();

        if (!user || user.banned) {
            request.session.destroy(() => {
                response.redirect('/login');
            });

            return;
        }

        return response.render('profile', {
            user,
            isOwnProfile: true
        });
    } catch (error) {
        console.error(error);

        return response.status(500).render('error', {
            title: 'Server Error',
            message: 'Unable to load profile.'
        });
    }
});

app.get('/profile/:id', requireLogin, async (request, response) => {
    try {
        const user = await User.findById(request.params.id).lean();

        if (!user || user.banned) {
            return response.status(404).render('error', {
                title: 'User Not Found',
                message: 'That user does not exist.'
            });
        }

        return response.render('profile', {
            user,
            isOwnProfile:
                user._id.toString() === request.session.userId
        });
    } catch (error) {
        console.error(error);

        return response.status(404).render('error', {
            title: 'User Not Found',
            message: 'That user does not exist.'
        });
    }
});

/*
|--------------------------------------------------------------------------
| Logout
|--------------------------------------------------------------------------
*/

app.post('/logout', (request, response) => {
    request.session.destroy(error => {
        if (error) {
            console.error('Logout error:', error);
            return response.redirect('/dashboard');
        }

        response.clearCookie('connect.sid');

        return response.redirect('/');
    });
});

/*
|--------------------------------------------------------------------------
| Admin Dashboard
|--------------------------------------------------------------------------
*/

app.get('/admin', requireAdmin, async (request, response) => {
    try {
        const users = await User.find()
            .select('-password')
            .sort({ joinDate: 1 })
            .lean();

        return response.render('admin', {
            users,
            currentUserId: request.session.userId
        });
    } catch (error) {
        console.error('Admin error:', error);

        return response.status(500).render('error', {
            title: 'Server Error',
            message: 'Unable to load the admin dashboard.'
        });
    }
});

/*
|--------------------------------------------------------------------------
| Admin - Ban/Remove User
|--------------------------------------------------------------------------
*/

app.post(
    '/admin/users/:id/remove',
    requireAdmin,
    async (request, response) => {
        try {
            if (request.params.id === request.session.userId) {
                return response.status(400).render('error', {
                    title: 'Invalid Action',
                    message: 'You cannot remove your own account.'
                });
            }

            const user = await User.findById(request.params.id);

            if (!user) {
                return response.status(404).render('error', {
                    title: 'User Not Found',
                    message: 'That user does not exist.'
                });
            }

            user.banned = true;
            await user.save();

            /*
             * If the banned user is currently connected,
             * disconnect them and notify the other clients.
             */
            const { connectedClients } = require('./utils/chatUtils');

            const connectedClient = connectedClients.find(
                client =>
                    client.userId === request.params.id
            );

            if (connectedClient) {
                sendToClient(connectedClient.socket, {
                    type: 'banned',
                    message:
                        'Your account has been banned by an administrator.'
                });

                connectedClient.socket.close();
            }

            broadcast({
                type: 'onlineUsers',
                users: getOnlineUsers(),
                onlineCount: getOnlineCount()
            });

            return response.redirect('/admin');
        } catch (error) {
            console.error('Remove user error:', error);

            return response.status(500).render('error', {
                title: 'Server Error',
                message: 'Unable to remove that user.'
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| WebSocket Chat
|--------------------------------------------------------------------------
*/

app.ws('/ws', (socket, request) => {
    if (!request.session || !request.session.userId) {
        socket.send(
            JSON.stringify({
                type: 'error',
                message: 'You must be logged in to use the chat.'
            })
        );

        socket.close();

        return;
    }

    const username = request.session.username;
    const userId = request.session.userId;

    onNewClientConnected(socket, username, userId);

    /*
     * Send current online users to the newly connected user.
     */
    sendToClient(socket, {
        type: 'onlineUsers',
        users: getOnlineUsers(),
        onlineCount: getOnlineCount()
    });

    /*
     * Tell everyone about the new user.
     */
    broadcast({
        type: 'userJoined',
        username,
        message: `User ${username} has joined the chat!`,
        users: getOnlineUsers(),
        onlineCount: getOnlineCount()
    });

    socket.on('message', async rawMessage => {
        try {
            const parsedMessage = JSON.parse(rawMessage);

            if (parsedMessage.type !== 'message') {
                return;
            }

            const messageText =
                typeof parsedMessage.message === 'string'
                    ? parsedMessage.message.trim()
                    : '';

            if (!messageText) {
                return;
            }

            if (messageText.length > 1000) {
                sendToClient(socket, {
                    type: 'error',
                    message:
                        'Messages cannot be longer than 1000 characters.'
                });

                return;
            }

            /*
             * Verify the user still exists and is not banned.
             */
            const user = await User.findById(userId);

            if (!user || user.banned) {
                sendToClient(socket, {
                    type: 'banned',
                    message:
                        'Your account is no longer permitted to use the chat.'
                });

                socket.close();

                return;
            }

            const savedMessage = await onNewMessage(
                messageText,
                username,
                userId
            );

            broadcast({
                type: 'newMessage',
                username: savedMessage.username,
                message: savedMessage.message,
                timestamp: savedMessage.timestamp
            });
        } catch (error) {
            console.error('WebSocket message error:', error);

            sendToClient(socket, {
                type: 'error',
                message: 'Unable to send your message.'
            });
        }
    });

    socket.on('close', () => {
        const disconnectedClient =
            onClientDisconnected(socket);

        if (!disconnectedClient) {
            return;
        }

        broadcast({
            type: 'userLeft',
            username: disconnectedClient.username,
            message:
                `User ${disconnectedClient.username} has left the chat.`,
            users: getOnlineUsers(),
            onlineCount: getOnlineCount()
        });
    });
});

/*
|--------------------------------------------------------------------------
| 404
|--------------------------------------------------------------------------
*/

app.use((request, response) => {
    response.status(404).render('error', {
        title: 'Page Not Found',
        message: 'The page you requested could not be found.'
    });
});

/*
|--------------------------------------------------------------------------
| MongoDB
|--------------------------------------------------------------------------
*/

mongoose
    .connect(MONGO_URI)
    .then(async () => {
        console.log('Connected to MongoDB');

        /*
         * Optional convenience:
         * If no admin exists, the first registered user
         * can be promoted manually through MongoDB.
         */
        console.log(`Server running on http://localhost:${3000}`);

        app.listen(3000);
    })
    .catch(error => {
        console.error(
            'MongoDB connection error:',
            error
        );
    });


