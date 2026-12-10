// Assignment 3 - Part 2: Simple CRUD Operations Using Express.js
// All the data is read from and written to users.json with the fs module.

const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const USERS_FILE = path.join(__dirname, "users.json");

app.use(express.json());

const readUsers = () => {
    const data = fs.readFileSync(USERS_FILE, "utf8");
    return data.trim() ? JSON.parse(data) : [];
};

const writeUsers = (users) => {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2) + "\n");
};

const nextId = (users) => users.reduce((max, user) => Math.max(max, user.id), 0) + 1;

const emailTaken = (users, email, ignoreId) =>
    users.some(
        (user) => user.email.toLowerCase() === String(email).toLowerCase() && user.id !== ignoreId
    );

//#1 Add a new user, email must not exist
// URL: POST /user
app.post("/user", (req, res) => {
    const { name, age, email } = req.body;
    if (!name || age === undefined || !email) {
        return res.status(400).json({ message: "name, age and email are required." });
    }
    const users = readUsers();
    if (emailTaken(users, email)) {
        return res.status(409).json({ message: "Email already exists." });
    }
    const newUser = { id: nextId(users), name, age: Number(age), email };
    users.push(newUser);
    writeUsers(users);
    res.status(201).json(newUser);
});

//#2 Update name, age or email by ID
// URL: PATCH /user/:id
app.patch("/user/:id", (req, res) => {
    const id = Number(req.params.id);
    const { name, age, email } = req.body;
    const users = readUsers();
    const user = users.find((item) => item.id === id);
    if (!user) {
        return res.status(404).json({ message: "User not found." });
    }
    if (email !== undefined && emailTaken(users, email, id)) {
        return res.status(409).json({ message: "Email already exists." });
    }
    if (name !== undefined) user.name = name;
    if (age !== undefined) user.age = Number(age);
    if (email !== undefined) user.email = email;
    writeUsers(users);
    res.status(200).json(user);
});

//#3 Delete a user by ID, from params or body
// URL: DELETE /user{/:id}
const deleteUser = (id, res) => {
    const users = readUsers();
    const index = users.findIndex((item) => item.id === Number(id));
    if (index === -1) {
        return res.status(404).json({ message: "User not found." });
    }
    const deleted = users.splice(index, 1)[0];
    writeUsers(users);
    res.status(200).json({ message: "User deleted successfully.", user: deleted });
};

app.delete("/user/:id", (req, res) => {
    deleteUser(req.params.id, res);
});

app.delete("/user", (req, res) => {
    if (!req.body || req.body.id === undefined) {
        return res.status(400).json({ message: "Send the user id in the body" });
    }
    deleteUser(req.body.id, res);
});

//#4 Get a user by name (query param)
// URL: GET /user/getByName
app.get("/user/getByName", (req, res) => {
    const { name } = req.query;
    if (!name) {
        return res.status(400).json({ message: "name query parameter is required." });
    }
    const user = readUsers().find(
        (item) => item.name.toLowerCase() === String(name).toLowerCase()
    );
    if (!user) {
        return res.status(404).json({ message: "User not found." });
    }
    res.status(200).json(user);
});

//#5 Get all users
// URL: GET /user
app.get("/user", (req, res) => {
    res.status(200).json(readUsers());
});

//#6 Filter users by minimum age
// URL: GET /user/filter
app.get("/user/filter", (req, res) => {
    const { minAge } = req.query;
    if (minAge === undefined || Number.isNaN(Number(minAge))) {
        return res.status(400).json({ message: "minAge query parameter is required." });
    }
    const users = readUsers().filter((user) => user.age >= Number(minAge));
    if (users.length === 0) {
        return res.status(200).json({ message: "no user found" });
    }
    res.status(200).json(users);
});
//#7 Get a user by ID
// URL: GET /user/:id
app.get("/user/:id", (req, res) => {
    const user = readUsers().find((item) => item.id === Number(req.params.id));
    if (!user) {
        return res.status(404).json({ message: "User not found." });
    }
    res.status(200).json(user);
});

app.listen(PORT, () => {
    console.log("Server is running on http://localhost:" + PORT);
});