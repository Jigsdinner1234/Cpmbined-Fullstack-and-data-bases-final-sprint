# Real-Time Chat Application

A full-stack real-time chat application built with **Node.js**, **Express.js**, **MongoDB**, **EJS**, and **WebSockets**. This project was completed as the combined final sprint for the Fullstack Development and Databases courses at Keyin College.

## Project Overview

This application allows users to register, log in, chat with other users in real time, view user profiles, and manage users through an administrator dashboard. The project demonstrates full-stack web development concepts including authentication, database integration, real-time communication, session management, and role-based access control.

## Features

### User Authentication

* User registration with unique usernames
* Secure password hashing using bcrypt
* User login and logout functionality
* Session-based authentication
* Protected routes for authenticated users

### Home Page

* Landing page for guests
* Login and registration links
* Displays the current number of online users
* No WebSocket connection required for homepage visitors

### Real-Time Chat

* WebSocket-powered messaging using express-ws
* Real-time message broadcasting
* Online users list
* Join notifications when users enter the chat
* Sender username displayed with every message
* Timestamp displayed with every message
* Chat history begins from the user's login session

### User Profiles

* View your own profile
* View profiles of other registered users
* Display username and join date
* Authentication required to access profiles

### Site Navigation

* Shared EJS header partial on all authenticated pages
* Navigation links for:

  * Chat
  * Profile
  * Logout
  * Admin Dashboard (administrators only)

### Admin Dashboard

* View all registered users
* Remove or ban users
* Restricted to administrator accounts

### Database Storage

MongoDB is used to store:

#### Users

* Username
* Hashed password
* Role (User/Admin)
* Join date

#### Messages

* Message content
* Sender username
* Timestamp

## Technologies Used

### Backend

* Node.js
* Express.js
* express-session
* express-ws

### Database

* MongoDB
* Mongoose

### Frontend

* EJS Templates
* HTML5
* CSS3

### Security

* bcrypt

## Project Structure

```text
Cpmbined-Fullstack-and-data-bases-final-sprint
 ┣ .git
 ┃ ┣ hooks
 ┃ ┃ ┣ applypatch-msg.sample
 ┃ ┃ ┣ commit-msg.sample
 ┃ ┃ ┣ fsmonitor-watchman.sample
 ┃ ┃ ┣ post-update.sample
 ┃ ┃ ┣ pre-applypatch.sample
 ┃ ┃ ┣ pre-commit.sample
 ┃ ┃ ┣ pre-merge-commit.sample
 ┃ ┃ ┣ pre-push.sample
 ┃ ┃ ┣ pre-rebase.sample
 ┃ ┃ ┣ pre-receive.sample
 ┃ ┃ ┣ prepare-commit-msg.sample
 ┃ ┃ ┣ push-to-checkout.sample
 ┃ ┃ ┣ sendemail-validate.sample
 ┃ ┃ ┗ update.sample
 ┃ ┣ info
 ┃ ┃ ┗ exclude
 ┃ ┣ logs
 ┃ ┃ ┣ refs
 ┃ ┃ ┃ ┣ heads
 ┃ ┃ ┃ ┃ ┗ main
 ┃ ┃ ┃ ┗ remotes
 ┃ ┃ ┃ ┃ ┗ origin
 ┃ ┃ ┃ ┃ ┃ ┣ HEAD
 ┃ ┃ ┃ ┃ ┃ ┗ main
 ┃ ┃ ┗ HEAD
 ┃ ┣ objects
 ┃ ┃ ┣ 02
 ┃ ┃ ┃ ┗ 03cbdfab8ce4ab2f59c8b0d124c1bd81f27e2f
 ┃ ┃ ┣ 1e
 ┃ ┃ ┃ ┗ d412eccf841730005cf63888870f7a84d2a7e0
 ┃ ┃ ┣ 74
 ┃ ┃ ┃ ┗ b35eba6c14f166e857ae19a0ff8512a209e7b1
 ┃ ┃ ┣ 7c
 ┃ ┃ ┃ ┗ 20596413c6302646fa8d8aecc8420519847876
 ┃ ┃ ┣ 87
 ┃ ┃ ┃ ┗ 73f8f89a5f3a7d92de008ee53052e47f24e961
 ┃ ┃ ┣ 90
 ┃ ┃ ┃ ┗ b87cf5d97a090e9fa435c7d60f2effdce1ce5c
 ┃ ┃ ┣ 94
 ┃ ┃ ┃ ┗ 3169374038f972ea5496300f05ed567b52cc51
 ┃ ┃ ┣ 95
 ┃ ┃ ┃ ┗ 7b98f27d00c76aa78d129baabeb3cf39428a70
 ┃ ┃ ┣ 9b
 ┃ ┃ ┃ ┗ 9baac464179d27340428f54bb2456c2d0453d1
 ┃ ┃ ┣ 9c
 ┃ ┃ ┃ ┗ 642191f99999537162c299d998e26ed93f5682
 ┃ ┃ ┣ 9e
 ┃ ┃ ┃ ┗ 3e21e912ca97b3e186afbd0cce00c1c88f8aa3
 ┃ ┃ ┣ b2
 ┃ ┃ ┃ ┗ f80fa6ee5d324309023177c4ba1d2dd7871a2d
 ┃ ┃ ┣ b6
 ┃ ┃ ┃ ┣ 98c107651c422aa8e5544d298406e25a22ceb5
 ┃ ┃ ┃ ┗ fa7977b98831c01f1abb27272ad072efa4077d
 ┃ ┃ ┣ ba
 ┃ ┃ ┃ ┗ c05582a762ea2227dc9698aa161167741b8dd7
 ┃ ┃ ┣ c0
 ┃ ┃ ┃ ┗ 8cb0af84c96bba354d45bfedb86a6e39826974
 ┃ ┃ ┣ c9
 ┃ ┃ ┃ ┗ de981b9ffe8bdffb0d7108af763001eae7d2db
 ┃ ┃ ┣ d2
 ┃ ┃ ┃ ┗ e7d0d9fb6bcdae5e574f76f32b42117d9cc9bc
 ┃ ┃ ┣ info
 ┃ ┃ ┗ pack
 ┃ ┃ ┃ ┣ pack-770c56a7aca070947cd6c59ab3f61832eb187b12.idx
 ┃ ┃ ┃ ┣ pack-770c56a7aca070947cd6c59ab3f61832eb187b12.pack
 ┃ ┃ ┃ ┗ pack-770c56a7aca070947cd6c59ab3f61832eb187b12.rev
 ┃ ┣ refs
 ┃ ┃ ┣ heads
 ┃ ┃ ┃ ┗ main
 ┃ ┃ ┣ remotes
 ┃ ┃ ┃ ┗ origin
 ┃ ┃ ┃ ┃ ┣ HEAD
 ┃ ┃ ┃ ┃ ┗ main
 ┃ ┃ ┗ tags
 ┃ ┣ COMMIT_EDITMSG
 ┃ ┣ config
 ┃ ┣ description
 ┃ ┣ FETCH_HEAD
 ┃ ┣ HEAD
 ┃ ┣ index
 ┃ ┗ packed-refs
 ┣ Models
 ┃ ┣ Message.js
 ┃ ┗ User.js
 ┣ Public
 ┃ ┣ Frontend.js
 ┃ ┗ Style.css
 ┣ Utlis
 ┃ ┗ chatUtils.js
 ┣ Views
 ┃ ┣ index
 ┃ ┃ ┣ Partials
 ┃ ┃ ┃ ┗ header.ejs
 ┃ ┃ ┣ authenticated.ejs
 ┃ ┃ ┗ unauthenticated.ejs
 ┃ ┣ admin.ejs
 ┃ ┣ error.ejs
 ┃ ┣ login.ejs
 ┃ ┣ profile.ejs
 ┃ ┗ signup.ejs
 ┣ .gitignore
 ┣ index.js
 ┣ package-lock.json
 ┣ Package.json
 ┗ README.md
```

## Installation

### Clone the Repository

```bash
git clone <repository-url>
```

### Navigate to the Project Directory

```bash
cd <repository-name>
```

### Install Dependencies

```bash
npm install
```

### Configure Environment Variables

Create a `.env` file in the project root:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/chat-app
SESSION_SECRET=your-secret-key
```

### Start MongoDB

Make sure your MongoDB server is running.

### Start the Application

```bash
npm start
```

The application will be available at:

```text
http://localhost:3000
```

## User Roles

### Regular User

* Register an account
* Log in
* Send and receive chat messages
* View profiles
* View online users

### Administrator

* All regular user permissions
* Access admin dashboard
* View all registered users
* Remove or ban users

## WebSocket Events

### Client → Server

* User joins chat
* User sends message

### Server → Client

* New message broadcast
* User joined notification
* Online users update
* Chat updates in real time

## Security Features

* Password hashing with bcrypt
* Session-based authentication
* Protected routes
* Role-based access control
* Input validation during registration and login
* Unique username enforcement

## Course Requirements Checklist

### Functional Requirements

* [x] Landing page for unauthenticated users
* [x] Online user count displayed
* [x] User registration
* [x] Unique usernames enforced
* [x] Meaningful registration errors
* [x] Login-protected chat
* [x] Real-time messaging
* [x] Online users list
* [x] Join notifications
* [x] Timestamps and sender names
* [x] User profiles
* [x] Protected profile pages
* [x] Shared EJS header partial
* [x] Logout functionality
* [x] Admin dashboard
* [x] User removal/ban functionality
* [x] MongoDB data persistence
* [x] Password hashing with bcrypt

### Technology Requirements

* [x] Node.js
* [x] Express.js
* [x] EJS
* [x] MongoDB
* [x] WebSockets (express-ws)

## Team Members

| Name        | Role      |
| ---------   | --------- |
| Logan Marsh | Developer |
| Sam Higdon  | Developer |


## Screenshots

Add screenshots of:

1. Home Page
2. Registration Page
3. Login Page
4. Chat Room
5. User Profile
6. Admin Dashboard

## Future Improvements

* Private messaging
* User avatars
* Message editing and deletion
* Chat rooms/channels
* Typing indicators
* Read receipts
* File uploads
* Improved moderation tools

## License

This project was developed for educational purposes as part of the Keyin College Fullstack Development and Databases programs.
