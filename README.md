# Chatroom

This is a real-time chatroom application built with Node.js, Express, and Socket.IO.

## Project Structure

```
Project Root
├── chat_server.js          # Main server entry point. Handles HTTP requests and Socket.IO connections.
├── package.json            # Project dependencies and scripts.
├── data/                   # Directory for data storage.
│   ├── chatroom.json       # Stores the history of chat messages.
│   └── users.json          # Stores user account information (credentials, avatars).
└── public/                 # Directory for static files served to the client.
    ├── index.html          # The main HTML file for the chat interface.
    ├── style.css           # CSS styles for the application.
    └── scripts/            # Client-side JavaScript files.
        ├── authentication.js # Handles user sign-in, validation, and sign-out.
        ├── avatar.js         # Manages avatar selection and display codes.
        ├── registration.js   # Handles user registration logic.
        ├── socket.js         # Manages Socket.IO connections and real-time events.
        └── ui.js             # Controls the User Interface components and interactions.
```

## Features

*   **User Registration & Authentication:** Users can sign up with a username, password, name, and avatar.
*   **Real-time Messaging:** Messages are delivered instantly to all connected users.
*   **Online Users List:** See who is currently online.
*   **Typing Indicators:** See when other users are typing.
*   **Persistent Storage:** Users and chat history are saved to JSON files.
*   **Auto-initialization:** The application automatically creates necessary data files if they are missing.

## Getting Started

1.  Install dependencies:
    ```bash
    npm install
    ```
2.  Start the server:
    ```bash
    node chat_server.js
    ```
3.  Open your browser and navigate to `http://localhost:8000`.
