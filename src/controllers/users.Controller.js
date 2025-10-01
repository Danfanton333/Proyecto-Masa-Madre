import { connect } from '../config/db/connect.js';
import { encryptPassword, comparePassword } from '../library/appBcrypt.js';
import jwt from 'jsonwebtoken';

export const showUsers = async (req, res) => {
    try {
        const sqlQuery = `
            SELECT
                U.User_id,
                U.User_name,
                U.User_email,
                U.User_password,
                U.Role_fk,
                R.Role_name AS role_name
            FROM users U
            LEFT JOIN roles R ON U.Role_fk = R.Role_id
        `;
        const [result] = await connect.query(sqlQuery);
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ error: "Error fetching users", details: error.message });
    }
};

export const showUsersId = async (req, res) => {
    try {
        const sqlQuery = `
            SELECT
                U.User_id,
                U.User_name,
                U.User_email,
                U.User_password,
                U.Role_fk,
                R.Role_name AS role_name
            FROM users U
            LEFT JOIN roles R ON U.Role_fk = R.Role_id
            WHERE U.User_id = ?
        `;
        const [result] = await connect.query(sqlQuery, [req.params.id]);
        if (result.length === 0) return res.status(404).json({ error: "User not found" });
        res.status(200).json(result[0]);
    } catch (error) {
        res.status(500).json({ error: "Error fetching user", details: error.message });
    }
};

export const addUsers = async (req, res) => {
    try {
        const {User_name, User_email, User_password, Role_fk} = req.body;
        if (!User_name || !User_email || !User_password || !Role_fk) {
            return res.status(400).json({ error: "Missing required fields" });
        }

        const hashedPassword = await encryptPassword(User_password);

        let sqlQuery = "INSERT INTO users (User_name, User_email, User_password, Role_fk) VALUES (?,?,?,?)";
    const [result] = await connect.query(sqlQuery, [User_name, User_email, hashedPassword, Role_fk]);
        res.status(201).json({
            data: [{ id: result.insertId, User_name, User_email, User_password, Role_fk}],
            status: 201
        });
    } catch (error) {
        res.status(500).json({ error: "Error adding users", details: error.message });
    }
};

export const updateUsers = async (req, res) => {
    try {
        const {User_name, User_email, User_password, Role_fk } = req.body;
        if ( !User_name || !User_email || !User_password || !Role_fk ) {
            return res.status(400).json({ error: "Missing required fields "});
        }
        let sqlQuery = "UPDATE users SET User_name=?, User_email=?, User_password=?, Role_fk=? WHERE User_id=?";
        const [result] = await connect.query(sqlQuery, [User_name, User_email, User_password, Role_fk,  req.params.id ]);
        if (result.affectedRows === 0) return res.status(404).json({ error: "users not found"});
        res.status(200).json({
            data: [{ User_name, User_email, User_password, Role_fk }],
            status: 200,
            updated: result.affectedRows
        });
    } catch (error) {
        res.status(500).json({ error: "Error updating users", details: error.message });
    }
};

export const deleteUsers = async (req, res) => {
    try {
        let sqlQuery = "DELETE FROM users WHERE User_id = ?";
        const [result] = await connect.query(sqlQuery, [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: "users not found" });
        res.status(200).json({
            data: [],
            status: 200,
            deleted: result.affectedRows
        });
    } catch (error) {
        res.status(500).json({ error: "Error deleting users", details: error.message});
    }
};

export const loginUser = async (req, res) => {
    try {
        let { User_email, User_password } = req.body;

        if (!User_email || !User_password) {
            return res.status(400).json({ error: "Email and password are required" });
        }

        User_email = String(User_email);
        User_password = String(User_password);

        // Traer usuario con el nombre del rol
        const sqlQuery = `
            SELECT 
                U.User_id, 
                U.User_name,
                U.User_email, 
                U.User_password, 
                U.Role_fk,
                R.Role_name
            FROM users U
            LEFT JOIN roles R ON U.Role_fk = R.Role_id
            WHERE U.User_email = ?
        `;
        const [rows] = await connect.query(sqlQuery, [User_email]);

        if (rows.length === 0) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        const user = rows[0];
        const isPasswordValid = await comparePassword(User_password, String(user.User_password));
        
        if (!isPasswordValid) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        const token = jwt.sign(
            {
                id: user.User_id,
                username: user.User_name
            },
            process.env.JWT_SECRET || "defaultsecret",
            { expiresIn: "1h" }
        );

        // Enviar cookie httpOnly además de la respuesta JSON
        try {
            res.cookie('token', token, {
                httpOnly: true,
                sameSite: 'lax',
                secure: false, // Cambiar a true si usas HTTPS
                maxAge: 60 * 60 * 1000, // 1h
                path: '/',
            });
        } catch (e) {}

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user.User_id,
                name: user.User_name,
                email: user.User_email,
                Role_fk: user.Role_fk,       // 👈 necesario para el frontend
                role: user.Role_name         // 👈 opcional pero útil
            }
        });
    } catch (error) {
        res.status(500).json({ error: "Error during login", details: error.message });
    }
};



