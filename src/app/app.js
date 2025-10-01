import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors'
import express from 'express';
import imgRoutes from '../routes/img.Routes.js';
import rolesRoutes from '../routes/roles.Routes.js';
import moduleRoutes from '../routes/module.Routes.js';
import users from '../routes/users.Routes.js';
import cookieParser from 'cookie-parser';
import { verifyToken } from '../middleware/authMiddleware.js';

// Configuración de rutas y archivos estáticos para dashboards
const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicPath = path.join(__dirname, '../public');
const assetsPath = path.join(publicPath, 'assets');

// Archivos estáticos (solo assets, no exponer views directamente)
app.use('/assets', express.static(assetsPath));


app.use(cors());
app.use(cookieParser());

app.use(express.json());

app.use('/masaMadre', imgRoutes);
app.use('/masaMadre', rolesRoutes);
app.use('/masaMadre', moduleRoutes);
app.use('/masaMadre', users);

// Rutas amigables para dashboards
app.get('/dashboard/roles', verifyToken, (req, res) => {
    res.sendFile(path.join(publicPath, 'views/dashboard/roles/roles.html'));
});
app.get('/dashboard/users', verifyToken, (req, res) => {
    res.sendFile(path.join(publicPath, 'views/dashboard/users/users.html'));
});
app.get('/dashboard/img', verifyToken, (req, res) => {
    res.sendFile(path.join(publicPath, 'views/dashboard/img/img.html'));
});
app.get('/dashboard/module', verifyToken, (req, res) => {
    res.sendFile(path.join(publicPath, 'views/dashboard/module/module.html'));
});
app.get('/dashboard/homeDashboard', verifyToken, (req, res) => {
    res.sendFile(path.join(publicPath, 'views/dashboard/homeDashboard/homeDashboard.html'));
});
app.get('/generalViews/home', (req, res) => {
    res.sendFile(path.join(publicPath, 'views/generalViews/home/home.html'));
});
app.get('/generalViews/recipes', (req, res) => {
    res.sendFile(path.join(publicPath, 'views/generalViews/recipes/recipes.html'));
});
app.get('/generalViews/lifeStories', (req, res) => {
    res.sendFile(path.join(publicPath, 'views/generalViews/lifeStories/lifeStories.html'));
});
app.get('/generalViews/login', (req, res) => {
    res.sendFile(path.join(publicPath, 'views/generalViews/login/login.html'));
});

// Logout (limpiar cookie del lado servidor)
app.post('/auth/logout', (req, res) => {
    try {
        res.clearCookie('token', {
            httpOnly: true,
            sameSite: 'lax',
            secure: false,
            path: '/',
        });
    } catch (e) {}
    res.status(200).json({ message: 'Logged out' });
});


// Redirección de rutas antiguas a rutas amigables (opcional)
// Nota: Ya no exponemos /views estáticamente, por lo que estas rutas no deberían ser accesibles directamente.
app.get('/views/dashboard/:section/:file', (req, res) => {
    const section = req.params.section;
    const map = {
        img: '/dashboard/img',
        users: '/dashboard/users',
        roles: '/dashboard/roles',
        module: '/dashboard/module',
        homeDashboard: '/dashboard/homeDashboard'
    };
    if (map[section]) return res.redirect(map[section]);
    res.status(404).send('Not found');
});

app.get('/views/generalViews/:section/:file', (req, res) => {
    const section = req.params.section;
    const map = {
        home: '/generalViews/home',
        recipes: '/generalViews/recipes',
        lifeStories: '/generalViews/lifeStories',
        login: '/generalViews/login'
    };
    if (map[section]) return res.redirect(map[section]);
    res.status(404).send('Not found');
});

// Middleware para manejar errores 404
app.use((req, res) => {
    res.status(404).json({ message: 'Endpoint not found' });
});

export default app;