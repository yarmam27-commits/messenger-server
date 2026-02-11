const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const bcrypt = require("bcrypt");
const User = require("./models/User");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", // разрешаем всем клиентам
        methods: ["GET", "POST"]
    }
});

app.use(cors());
app.use(express.json());

const MONGO_URI = "mongodb+srv://Yar123456:Yar123456@cluster0.2ab0hle.mongodb.net/messenger?retryWrites=true&w=majority";

// Подключаемся к MongoDB
mongoose.connect(MONGO_URI)
.then(() => console.log("MongoDB connected ✅"))
.catch(err => console.log("MongoDB error ❌", err));

// ===== Регистрация =====
app.post("/register", async (req, res) => {
    const { username, email, password } = req.body;
    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: "Пользователь уже существует" });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({ username, email, password: hashedPassword });
        await newUser.save();
        res.status(201).json({ message: "Пользователь зарегистрирован ✅" });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Ошибка сервера" });
    }
});

// ===== Логин =====
app.post("/login", async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: "Пользователь не найден" });

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) return res.status(400).json({ message: "Неверный пароль" });

        res.status(200).json({ message: "Вход выполнен ✅", userId: user._id, username: user.username });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Ошибка сервера" });
    }
});

// ======= Мини-чат через Socket.io =======
io.on("connection", (socket) => {
    console.log("New user connected:", socket.id);

    // Получаем сообщение от клиента
    socket.on("chatMessage", (data) => {
        // Отправляем всем клиентам
        io.emit("chatMessage", data);
    });

    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });
});

const PORT = 5000;
server.listen(PORT, () => console.log("Server running on port " + PORT));