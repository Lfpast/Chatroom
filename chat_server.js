const express = require("express");

const bcrypt = require("bcrypt");
const fs = require("fs");
const session = require("express-session");
const { Hash } = require("crypto");

// Ensure data directory and files exist
if (!fs.existsSync('data')) {
    fs.mkdirSync('data');
}
if (!fs.existsSync('data/users.json')) {
    fs.writeFileSync('data/users.json', '{}');
}
if (!fs.existsSync('data/chatroom.json')) {
    fs.writeFileSync('data/chatroom.json', '[]');
}

// Create the Express app
const app = express();

// Use the 'public' folder to serve static files
app.use(express.static("public"));

// Use the json middleware to parse JSON data
app.use(express.json());

// Use the session middleware to maintain sessions
const chatSession = session({
    secret: "game",
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: { maxAge: 300000 }
});

app.use(chatSession);

// This helper function checks whether the text only contains word characters
function containWordCharsOnly(text) {
    return /^\w+$/.test(text);
}

// Handle the /register endpoint
// Registers a new user if the username is unique and valid
app.post("/register", (req, res) => {
    // Get the JSON data from the body
    const { username, avatar, name, password, confirm_password } = req.body;
    
    const data = fs.readFileSync('data/users.json', 'utf-8');
    const users = JSON.parse(data);

    if (username == '' || avatar == '' || name == '' || password == '') {
        res.json({ status: "error", error: "Username/avatar/name/password cannot be empty."});
        return;
    }

    if (!containWordCharsOnly(username)) {
        res.json({ status: "error", error: "Username contains invalid characters."});
        return;
    }

    if (username in users) {
        res.json({ status: "error", error: "Username has already been used."});
        return;
    }

    const hash = bcrypt.hashSync(password, 10);
    users[username] = { avatar: avatar, name: name, password: hash };

    fs.writeFileSync('data/users.json', JSON.stringify(users, null, 2), 'utf-8');

    res.json({ status: "success" });
});

// Handle the /signin endpoint
// Authenticates a user and starts a session
app.post("/signin", (req, res) => {
    // Get the JSON data from the body
    const { username, password } = req.body;

    const data = fs.readFileSync('data/users.json', 'utf-8');
    const users = JSON.parse(data);

    if (username in users) {
        const hashedPassword = users[username].password;
        if (bcrypt.compareSync(password, hashedPassword)) {
            const { avatar, name } = users[username];
            req.session.user = { username, avatar, name };
            res.json({ status: 'success', user: { username, avatar, name } });
            return;
        }
    }
    res.json({ status: "error", error: "Invalid username or password." });
});

// Handle the /validate endpoint
// Checks if the user is currently signed in
app.get("/validate", (req, res) => {
    if (req.session.user) {
        res.json({ status: 'success', user: req.session.user });
    } else {
        res.json({ status: "error", error: "User has not signed in." });
    }
});

// Handle the /signout endpoint
// Signs out the current user and destroys the session
app.get("/signout", (req, res) => {
    if (!req.session.user) {
        res.json({ status: "error", error: "User is not logged in." });
        return;
    }
    req.session.user = null;
    res.json({ status: "success" });
});

const { createServer } = require('http');
const { Server } = require('socket.io');
const httpServer = createServer(app);
const io = new Server(httpServer);
const onlineUsers = {};

// Using the session
io.use((socket, next) => {
    chatSession(socket.request, {}, next);
});

// Handle the session connection
// Manages real-time socket connections, user status, and messaging
io.on('connection', (socket) => {
    const user = socket.request.session.user;
    if (user) {
        const { username, avatar, name } = user;
        onlineUsers[username] = { avatar: avatar, name: name };
        io.emit('add user', JSON.stringify({ username, avatar, name }));

        socket.on('get users', () => {
            socket.emit('users', JSON.stringify(onlineUsers));
        });

        socket.on('get messages', () => {
            const chatroom = JSON.parse(fs.readFileSync('data/chatroom.json'));
            socket.emit('messages', JSON.stringify(chatroom));
        });

        socket.on('post message', (content) => {
            const message = {
                user: { username, avatar, name },
                datetime: new Date(),
                content: content
            };
            io.emit('add message', JSON.stringify(message));
            const chatroom = JSON.parse(fs.readFileSync('data/chatroom.json'));
            chatroom.push(message);
            fs.writeFileSync('data/chatroom.json', JSON.stringify(chatroom, null, 2));
        });

        socket.on('typing', () => {
            socket.broadcast.emit('user typing', JSON.stringify({ username, name }));
        });

        socket.on('disconnect', () => {
            io.emit('remove user', JSON.stringify({ username, avatar, name }));
            delete onlineUsers[username];
        });
    }
});

httpServer.listen(8000, () => {
    console.log('Server running on port 8000');
});